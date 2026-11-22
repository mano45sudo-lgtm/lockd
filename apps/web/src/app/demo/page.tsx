import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { Badge, Box, Button, Container, HStack, Heading, Link, SimpleGrid, Stack, Text } from "@chakra-ui/react";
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
    <Box minH="100dvh" bg="bg.subtle">
      <Container maxW="5xl" px={{ base: "4", md: "8" }} py="8">
        <Stack gap="6">
          <HStack justify="space-between" wrap="wrap" gap="3">
            <HStack gap="3">
              <Logo />
              <Badge colorPalette="accent" variant="subtle">
                Demo controls
              </Badge>
            </HStack>
            <HStack gap="2" textStyle="xs" color="fg.muted" wrap="wrap">
              <Badge variant="outline">Escrow: {chain ? "blockchain" : "mock"}</Badge>
              <Badge variant="outline">Push: {pushPublicKey() ? "on" : "off"}</Badge>
              <Text fontFamily="mono">{base}</Text>
            </HStack>
          </HStack>

          {reset && <Notice tone="success" title="Demo data reset" />}
          {missing && <Notice tone="warning" title="No demo accounts yet">Reset the demo first.</Notice>}

          <SimpleGrid columns={{ base: 1, md: 2 }} gap="6">
            <Panel title="1. Start fresh" description={`Wipes everything and recreates the demo jobs.${chain ? " In blockchain mode this sends about 26 transactions; keep the chain running." : ""}`}>
              <form action={resetDemoAction}>
                <Button type="submit" colorPalette="accent" variant="solid">
                  <RotateCcw size={14} /> Reset demo data
                </Button>
              </form>
            </Panel>
            <Panel title="2. Phone 1: sign in" description="One tap, no typing on stage.">
              <HStack gap="2">
                <form action={demoSignInAction}>
                  <input type="hidden" name="email" value="demo@lockd.app" />
                  <Button type="submit" variant="outline">
                    <User size={14} /> Freelancer (Riya)
                  </Button>
                </form>
                <form action={demoSignInAction}>
                  <input type="hidden" name="email" value="reviewer@lockd.app" />
                  <Button type="submit" variant="outline">
                    <Gavel size={14} /> Reviewer
                  </Button>
                </form>
              </HStack>
            </Panel>
          </SimpleGrid>

          <Panel title="3. Phone 2: scan a client link" description="Each code opens that job's client page.">
            <SimpleGrid columns={{ base: 1, sm: 2, lg: 3 }} gap="4">
              {jobs.map((j, i) => (
                <HStack key={j.id} align="start" gap="3" borderWidth="1px" borderRadius="lg" p="3">
                  <Box w="120px" h="120px" flexShrink="0" overflow="hidden" borderRadius="md" bg="white" dangerouslySetInnerHTML={{ __html: qrs[i] }} />
                  <Stack gap="1.5" minW="0">
                    <Text fontWeight="medium" textStyle="sm">
                      {j.project}
                    </Text>
                    <Text textStyle="xs" color="fg.muted">
                      {j.client.name}
                    </Text>
                    <StatusBadge status={j.status} alignSelf="start" />
                    <Link href={`/q/${j.publicSlug}`} textStyle="xs" color="accent.fg" fontFamily="mono" wordBreak="break-all">
                      /q/{j.publicSlug}
                    </Link>
                  </Stack>
                </HStack>
              ))}
            </SimpleGrid>
          </Panel>

          <Text textAlign="center" textStyle="xs" color="fg.subtle">
            Pitch script: docs/PITCH_DEMO.md
          </Text>
        </Stack>
      </Container>
    </Box>
  );
}
