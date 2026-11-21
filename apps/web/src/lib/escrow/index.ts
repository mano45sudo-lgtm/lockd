import { MockEscrow } from "./mock";
import type { EscrowService } from "./types";

export type { EscrowService };

let instance: EscrowService | undefined;

export function getEscrow(): EscrowService {
  if (instance) return instance;
  const mode = process.env.ESCROW_MODE ?? "mock";
  if (mode !== "mock") throw new Error(`ESCROW_MODE=${mode} not implemented yet (Phase 2)`);
  instance = new MockEscrow();
  return instance;
}
