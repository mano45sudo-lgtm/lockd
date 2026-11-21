export function GET() {
  return Response.json({ ok: true, escrowMode: process.env.ESCROW_MODE ?? "mock" });
}
