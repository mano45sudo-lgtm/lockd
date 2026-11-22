/**
 * The app talks to escrow only through this interface.
 * MockEscrow (ESCROW_MODE=mock): no chain, fake references.
 * ChainEscrow (ESCROW_MODE=chain): LockdEscrow on a local Hardhat node or Polygon Amoy.
 * Users never see crypto: the UI only shows "Locked" / "Released".
 */
export type TxResult = { txHash: string };

export interface EscrowService {
  readonly mode: "mock" | "chain";
  /** Client accepted: records the quote fingerprint on-chain. Returns the on-chain deal id. */
  createDeal(args: { dealId: string; payee?: string | null; amountPaise: number; quoteHash: string }): Promise<TxResult & { onchainId: string }>;
  /** Called after a (simulated) UPI payment succeeds. */
  fund(dealId: string, amountPaise: number): Promise<TxResult>;
  markDelivered(dealId: string): Promise<TxResult>;
  approve(dealId: string): Promise<TxResult>;
  /** Returns null when the chain says it's too early (clocks can differ slightly). */
  autoRelease(dealId: string): Promise<TxResult | null>;
  raiseDispute(dealId: string): Promise<TxResult>;
  resolveDispute(dealId: string, toFreelancerPaise: number): Promise<TxResult>;
  /** Block-explorer link for a transaction, if one is configured. */
  txUrl(txHash: string): string | null;
}
