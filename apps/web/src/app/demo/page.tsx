import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { Gavel, RotateCcw, User } from "lucide-react";
import { db } from "@/lib/db";
import { currentEscrowMode } from "@/lib/escrow";
import { pushPublicKey } from "@/lib/notify";
import { baseUrl } from "@/lib/url";
import { Logo } from "@/components/lockd/Logo";
import { Notice, Panel, StatusBadge } from "@/components/lockd/kit";
import { demoSignInAction, resetDemoAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Demo controls" };

// Pitch control panel. Only exists when DEMO_MODE=true.
export default async function DemoPage({ searchParams }: { searchParams: Promise<{ reset?: string; missing?: string }> }) {
  if (process.env.DEMO_MODE !== "true") notFound();
  const { reset, missing } = await searchParams;
  const base = await baseUrl();
  const jobs = await db.quote.findMany({ orderBy: { createdAt: "asc" }, include: { client: true } });
  const qrs = await Promise.all(
    jobs.map((j) => QRCode.toString(`${base}/q/${j.publicSlug}`, { type: "svg", margin: 1, width: 120, color: { dark: "#111114", light: "#ffffff" } })),
  );
  const chain = currentEscrowMode() === "chain";

  return (
    <VStack as="main" gap={6} paddingInline={6} paddingBlock={8} style={{ width: "100%", maxWidth: 1040, marginInline: "auto", minHeight: "100dvh" }}>
      <HStack hAlign="between" vAlign="center" wrap="wrap" gap={3}>
        <HStack gap={3} vAlign="center">
          <Logo />
          <Badge variant="purple" label="Demo controls" />
        </HStack>
        <HStack gap={2} vAlign="center" wrap="wrap">
          <Badge variant="neutral" label={`Escrow: ${chain ? "blockchain" : "mock"}`} />
          <Badge variant="neutral" label={`Push: ${pushPublicKey() ? "on" : "off"}`} />
          <Text type="code" size="sm" color="secondary">
            {base}
          </Text>
        </HStack>
      </HStack>

      {reset && <Notice tone="success" title="Demo data reset" />}
      {missing && (
        <Notice tone="warning" title="No demo accounts yet">
          Reset the demo first.
        </Notice>
      )}

      <Grid columns={{ minWidth: 320, max: 2, repeat: "fit" }} gap={6}>
        <Panel title="1. Start fresh" description={`Wipes everything and recreates the demo jobs.${chain ? " In blockchain mode this sends about 26 transactions; keep the chain running." : ""}`}>
          <form action={resetDemoAction}>
            <Button type="submit" label="Reset demo data" variant="primary" icon={<RotateCcw size={14} />} />
          </form>
        </Panel>
        <Panel title="2. Phone 1: sign in" description="One tap, no typing on stage.">
          <HStack gap={2} wrap="wrap">
            <form action={demoSignInAction}>
              <input type="hidden" name="email" value="demo@lockd.app" />
              <Button type="submit" label="Freelancer (Riya)" variant="secondary" icon={<User size={14} />} />
            </form>
            <form action={demoSignInAction}>
              <input type="hidden" name="email" value="reviewer@lockd.app" />
              <Button type="submit" label="Reviewer" variant="secondary" icon={<Gavel size={14} />} />
            </form>
          </HStack>
        </Panel>
      </Grid>

      <Panel title="3. Phone 2: scan a client link" description="Each code opens that job's client page.">
        <Grid columns={{ minWidth: 280, max: 3, repeat: "fit" }} gap={4}>
          {jobs.map((j, i) => (
            <Card key={j.id} padding={3}>
              <HStack gap={3} vAlign="start">
                <span
                  style={{ width: 120, height: 120, flexShrink: 0, overflow: "hidden", borderRadius: "var(--radius-element)", background: "#fff", display: "block" }}
                  dangerouslySetInnerHTML={{ __html: qrs[i] }}
                />
                <VStack gap={1.5}>
                  <Text weight="medium">{j.project}</Text>
                  <Text type="supporting" color="secondary">
                    {j.client.name}
                  </Text>
                  <StatusBadge status={j.status} />
                  <Link href={`/q/${j.publicSlug}`} type="code" size="sm" className="break-all">
                    /q/{j.publicSlug}
                  </Link>
                </VStack>
              </HStack>
            </Card>
          ))}
        </Grid>
      </Panel>

      <Text type="supporting" color="secondary" justify="center">
        Pitch script: docs/PITCH_DEMO.md
      </Text>
    </VStack>
  );
}
