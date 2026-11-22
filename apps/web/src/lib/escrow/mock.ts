import type { EscrowService, TxResult } from "./types";

/**
 * Stand-in for the smart contract (ESCROW_MODE=mock). The database is the source of truth
 * for job state, so this only logs and returns fake references.
 */
export class MockEscrow implements EscrowService {
  readonly mode = "mock" as const;

  private tx(action: string, dealId: string): TxResult {
    const hash = `0xmock${Date.now().toString(16)}${Math.random().toString(16).slice(2, 10)}`;
    console.log(`[mock-escrow] ${action} ${dealId} ${hash}`);
    return { txHash: hash };
  }

  async createDeal({ dealId }: { dealId: string }) {
    return { ...this.tx("createDeal", dealId), onchainId: dealId };
  }
  async fund(dealId: string) {
    return this.tx("fund", dealId);
  }
  async markDelivered(dealId: string) {
    return this.tx("markDelivered", dealId);
  }
  async approve(dealId: string) {
    return this.tx("approve", dealId);
  }
  async autoRelease(dealId: string) {
    return this.tx("autoRelease", dealId);
  }
  async raiseDispute(dealId: string) {
    return this.tx("raiseDispute", dealId);
  }
  async resolveDispute(dealId: string) {
    return this.tx("resolveDispute", dealId);
  }
  txUrl() {
    return null;
  }
}
