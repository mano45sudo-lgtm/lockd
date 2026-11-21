/**
 * The app talks to escrow only through this interface.
 * Phase 1 uses MockEscrow (in-memory). Phase 2 adds ChainEscrow (QuoteLockEscrow on Hardhat / Amoy).
 * Users never see crypto: the UI only shows "Locked" / "Released".
 */
export interface EscrowService {
  createDeal(args: { dealId: string; freelancer: string; amountPaise: number; quoteHash: string }): Promise<void>;
  /** Called after a (simulated) UPI payment succeeds. */
  fund(dealId: string): Promise<{ txHash: string }>;
  markDelivered(dealId: string): Promise<void>;
  approve(dealId: string): Promise<{ txHash: string }>;
  autoRelease(dealId: string): Promise<{ txHash: string }>;
  raiseDispute(dealId: string, by: "FREELANCER" | "CLIENT"): Promise<void>;
  resolveDispute(dealId: string, toFreelancerPaise: number): Promise<void>;
}
