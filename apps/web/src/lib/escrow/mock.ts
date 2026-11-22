import type { EscrowService } from "./types";

/**
 * Phase 1 stand-in for the smart contract. The database is the source of truth for job state,
 * so this only logs and returns fake transaction hashes. Phase 2 replaces it with ChainEscrow.
 */
export class MockEscrow implements EscrowService {
  private tx(action: string, dealId: string) {
    const hash = `0xmock${Date.now().toString(16)}${Math.random().toString(16).slice(2, 10)}`;
    console.log(`[mock-escrow] ${action} ${dealId} ${hash}`);
    return { txHash: hash };
  }

  async createDeal({ dealId }: { dealId: string }) {
    this.tx("createDeal", dealId);
  }
  async fund(dealId: string) {
    return this.tx("fund", dealId);
  }
  async markDelivered(dealId: string) {
    this.tx("markDelivered", dealId);
  }
  async approve(dealId: string) {
    return this.tx("approve", dealId);
  }
  async autoRelease(dealId: string) {
    return this.tx("autoRelease", dealId);
  }
  async raiseDispute(dealId: string) {
    this.tx("raiseDispute", dealId);
  }
  async resolveDispute(dealId: string) {
    this.tx("resolveDispute", dealId);
  }
}
