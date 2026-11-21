import type { EscrowService } from "./types";

/** Phase 1 stand-in for the smart contract. Holds state in memory; fake tx hashes. */
export class MockEscrow implements EscrowService {
  private deals = new Map<string, { state: string }>();
  private tx = () => `0xmock${Date.now().toString(16)}`;

  async createDeal({ dealId }: { dealId: string }) {
    this.deals.set(dealId, { state: "Created" });
  }
  async fund(dealId: string) {
    this.set(dealId, "Funded");
    return { txHash: this.tx() };
  }
  async markDelivered(dealId: string) {
    this.set(dealId, "Delivered");
  }
  async approve(dealId: string) {
    this.set(dealId, "Released");
    return { txHash: this.tx() };
  }
  async autoRelease(dealId: string) {
    this.set(dealId, "AutoReleased");
    return { txHash: this.tx() };
  }
  async raiseDispute(dealId: string) {
    this.set(dealId, "Disputed");
  }
  async resolveDispute(dealId: string) {
    this.set(dealId, "Resolved");
  }

  private set(id: string, state: string) {
    if (!this.deals.has(id)) throw new Error(`Unknown deal ${id}`);
    this.deals.set(id, { state });
  }
}
