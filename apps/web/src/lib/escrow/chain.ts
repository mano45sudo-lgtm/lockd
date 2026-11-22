import { Contract, JsonRpcProvider, MaxUint256, NonceManager, Wallet, id as keccakId, isAddress, type ContractTransactionResponse } from "ethers";
import type { EscrowService, TxResult } from "./types";

/**
 * ESCROW_MODE=chain: the Lockd server wallet ("relayer") sends every transaction, so clients and
 * freelancers never need a wallet. After a (simulated) UPI payment the relayer mints the same amount
 * of MockINR (stand-in for a licensed rupee on-ramp) and locks it in LockdEscrow.
 */

// Human-readable ABI: only what the app calls. Kept in sync by the end-to-end test.
const ESCROW_ABI = [
  "function createDeal(bytes32 dealId, address payee, uint128 amount, bytes32 quoteHash)",
  "function fund(bytes32 dealId)",
  "function markDelivered(bytes32 dealId)",
  "function approve(bytes32 dealId)",
  "function autoRelease(bytes32 dealId)",
  "function raiseDispute(bytes32 dealId)",
  "function resolveDispute(bytes32 dealId, uint128 toPayee)",
  "function releasableAt(bytes32 dealId) view returns (uint64)",
  "error NotOperator()",
  "error NotArbiter()",
  "error BadState(uint8 current)",
  "error DealExists()",
  "error InvalidParams()",
  "error TooEarly(uint64 releasableAt)",
];
const TOKEN_ABI = [
  "function mint(address to, uint256 amount)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)",
];

function required(name: string) {
  const v = process.env[name];
  if (!v) throw new Error(`${name} is required when ESCROW_MODE=chain`);
  return v;
}

/** On-chain deal id: keccak256 of our database deal id. */
export const onchainDealId = (dealId: string) => keccakId(dealId);

export class ChainEscrow implements EscrowService {
  readonly mode = "chain" as const;
  private wallet: Wallet;
  private signer: NonceManager;
  private escrow: Contract;
  private token: Contract;
  private explorer: string | null;
  private queue: Promise<unknown> = Promise.resolve();
  private allowanceReady = false;

  constructor() {
    const provider = new JsonRpcProvider(required("CHAIN_RPC_URL"), undefined, { cacheTimeout: -1 });
    this.wallet = new Wallet(required("RELAYER_PRIVATE_KEY"), provider);
    // Tracks the nonce locally: back-to-back transactions never reuse a number.
    this.signer = new NonceManager(this.wallet);
    this.escrow = new Contract(required("ESCROW_CONTRACT_ADDRESS"), ESCROW_ABI, this.signer);
    this.token = new Contract(required("TOKEN_CONTRACT_ADDRESS"), TOKEN_ABI, this.signer);
    this.explorer = process.env.CHAIN_EXPLORER_URL?.replace(/\/$/, "") || null;
  }

  /** One relayer wallet = one nonce sequence, so transactions are sent one at a time. */
  private send(label: string, fn: () => Promise<ContractTransactionResponse>): Promise<TxResult> {
    const run = async () => {
      try {
        const tx = await fn();
        const receipt = await tx.wait();
        console.log(`[chain-escrow] ${label} ${tx.hash} block ${receipt?.blockNumber}`);
        return { txHash: tx.hash };
      } catch (e) {
        this.signer.reset(); // re-read the nonce from the chain after any failure
        throw new Error(`Escrow ${label} failed: ${readable(e)}`);
      }
    };
    const p = this.queue.then(run, run);
    this.queue = p.catch(() => {});
    return p;
  }

  private payout(payee?: string | null) {
    if (payee && isAddress(payee)) return payee;
    const fallback = process.env.PAYOUT_ADDRESS;
    return fallback && isAddress(fallback) ? fallback : this.wallet.address;
  }

  async createDeal({ dealId, payee, amountPaise, quoteHash }: { dealId: string; payee?: string | null; amountPaise: number; quoteHash: string }) {
    const id = onchainDealId(dealId);
    const r = await this.send("createDeal", () => this.escrow.createDeal(id, this.payout(payee), amountPaise, quoteHash));
    return { ...r, onchainId: id };
  }

  async fund(dealId: string, amountPaise: number) {
    const escrowAddr = await this.escrow.getAddress();
    if (!this.allowanceReady) {
      const allowance: bigint = await this.token.allowance(this.wallet.address, escrowAddr);
      if (allowance < BigInt(amountPaise)) await this.send("approveToken", () => this.token.approve(escrowAddr, MaxUint256));
      this.allowanceReady = true;
    }
    // Stand-in for the UPI -> on-chain rupee conversion.
    await this.send("mint", () => this.token.mint(this.wallet.address, amountPaise));
    return this.send("fund", () => this.escrow.fund(onchainDealId(dealId)));
  }

  markDelivered(dealId: string) {
    return this.send("markDelivered", () => this.escrow.markDelivered(onchainDealId(dealId)));
  }

  approve(dealId: string) {
    return this.send("approve", () => this.escrow.approve(onchainDealId(dealId)));
  }

  async autoRelease(dealId: string) {
    const id = onchainDealId(dealId);
    const openAt = Number(await this.escrow.releasableAt(id));
    const block = await this.wallet.provider!.getBlock("latest");
    if (!openAt || !block || block.timestamp < openAt) return null;
    return this.send("autoRelease", () => this.escrow.autoRelease(id));
  }

  raiseDispute(dealId: string) {
    return this.send("raiseDispute", () => this.escrow.raiseDispute(onchainDealId(dealId)));
  }

  /**
   * Only the contract's arbiter can resolve. ARBITER_PRIVATE_KEY lets a separate reviewer wallet sign;
   * if it's unset (local demos), the server wallet is also the arbiter (deploy default).
   */
  resolveDispute(dealId: string, toFreelancerPaise: number) {
    const key = process.env.ARBITER_PRIVATE_KEY;
    if (key && new Wallet(key).address !== this.wallet.address) {
      const arbiter = new Wallet(key, this.wallet.provider);
      const escrow = new Contract(this.escrow.target, ESCROW_ABI, arbiter);
      return this.send("resolveDispute", () => escrow.resolveDispute(onchainDealId(dealId), toFreelancerPaise));
    }
    return this.send("resolveDispute", () => this.escrow.resolveDispute(onchainDealId(dealId), toFreelancerPaise));
  }

  txUrl(txHash: string) {
    return this.explorer ? `${this.explorer}/tx/${txHash}` : null;
  }
}

function readable(e: unknown): string {
  const err = e as { revert?: { name?: string; args?: unknown[] }; shortMessage?: string; code?: string; message?: string };
  if (err.revert?.name) return `${err.revert.name}(${(err.revert.args ?? []).join(", ")})`;
  if (err.code === "ECONNREFUSED" || /ECONNREFUSED|failed to detect network/i.test(err.message ?? "")) return "blockchain node is not reachable";
  return err.shortMessage ?? err.message ?? String(e);
}
