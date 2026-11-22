import { ChainEscrow } from "./chain";
import { MockEscrow } from "./mock";
import type { EscrowService } from "./types";

export type { EscrowService };
export type EscrowMode = "mock" | "chain";

const instances: Partial<Record<EscrowMode, EscrowService>> = {};

/** Mode for new deals (ESCROW_MODE). */
export function currentEscrowMode(): EscrowMode {
  const mode = process.env.ESCROW_MODE ?? "mock";
  if (mode !== "mock" && mode !== "chain") throw new Error(`Unknown ESCROW_MODE "${mode}" (use "mock" or "chain")`);
  return mode;
}

/**
 * Escrow for a given mode. Existing deals keep the mode they were created with,
 * so switching ESCROW_MODE never strands deals that are already in progress.
 */
export function getEscrow(mode: string = currentEscrowMode()): EscrowService {
  const m = mode === "chain" ? "chain" : "mock";
  return (instances[m] ??= m === "chain" ? new ChainEscrow() : new MockEscrow());
}
