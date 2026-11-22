import NextLink from "next/link";
import { Badge, Box, Button, Container, Flex, Grid, HStack, Heading, Link, SimpleGrid, Stack, Text } from "@chakra-ui/react";
import { ArrowRight, Clock, FileCheck2, FileText, Fingerprint, Gavel, Link2, Lock, ShieldCheck, Stamp, Wallet } from "lucide-react";
import { currentFreelancer } from "@/lib/session";
import { Logo } from "@/components/lockd/Logo";
import { DealProgress } from "@/components/lockd/DealProgress";

export const metadata = { title: { absolute: "Lockd — get paid for the work you find yourself" } };

const STEPS = [
  { icon: Link2, title: "Send a quote link", text: "Scope, price, deadline and revisions in one link. Share it on WhatsApp." },
  { icon: Lock, title: "Client locks the money", text: "They accept and pay by UPI. The money sits in escrow, not with either side." },
  { icon: FileCheck2, title: "Deliver the work", text: "Upload files or a link. The client sees watermarked previews." },
  { icon: Wallet, title: "Get paid", text: "They approve, or the money releases itself after 7 days of silence." },
];

const FEATURES = [
  { icon: Stamp, title: "Auto-watermark", text: "Every delivery gets a watermarked preview. Originals unlock only when the money is released." },
  { icon: Fingerprint, title: "Fingerprinted quotes", text: "Accepting saves a fingerprint of the quote, so nobody can change the terms later." },
  { icon: Clock, title: "7-day auto-release", text: "No more chasing. If the client goes quiet after delivery, you're paid anyway." },
  { icon: FileText, title: "Invoices done for you", text: "An invoice is generated from the quote on delivery, ready as a PDF." },
  { icon: Gavel, title: "Fair disputes", text: "Either side can freeze the money. A reviewer decides from the quote, the files and both sides." },
  { icon: ShieldCheck, title: "On-chain record", text: "Each step can be recorded on a smart contract, so the rules can't be bent." },
];

function Section({ id, children, ...rest }: { id?: string; children: React.ReactNode } & React.ComponentProps<typeof Box>) {
  return (
    <Box as="section" id={id} py={{ base: "16", md: "24" }} scrollMarginTop="16" {...rest}>
      <Container maxW="6xl" px={{ base: "4", md: "8" }}>
        {children}
      </Container>
    </Box>
  );
}

/** Product visual built from the real components, with clearly fictional example data. */
function ExampleDeal() {
  return (
    <Box position="relative">
      <Box borderWidth="1px" borderRadius="2xl" bg="bg.panel" boxShadow="0 24px 48px -24px rgba(16, 16, 40, 0.18)" overflow="hidden">
        <HStack justify="space-between" px="5" py="3.5" borderBottomWidth="1px" bg="bg.subtle">
          <Text textStyle="xs" color="fg.muted" fontWeight="medium">
            Example deal
          </Text>
          <Badge colorPalette="accent" variant="subtle" gap="1">
            <Lock size={11} /> Locked
          </Badge>
        </HStack>
        <Stack gap="5" p="5">
          <Stack gap="0.5">
            <Text textStyle="sm" color="fg.muted">
              Kaveri Foods · Packaging design
            </Text>
            <Text textStyle="3xl" fontWeight="semibold" letterSpacing="-0.03em" className="tabular">
              ₹32,000
            </Text>
            <Text textStyle="sm" color="fg.muted">
              Held in escrow until the work is approved
            </Text>
          </Stack>
          <DealProgress status="FUNDED" compact />
          <Grid templateColumns="1fr 1fr" gap="3">
            <Box borderWidth="1px" borderRadius="lg" p="3">
              <Text textStyle="xs" color="fg.muted">
                Auto-release
              </Text>
              <Text textStyle="sm" fontWeight="medium">
                7 days after delivery
              </Text>
            </Box>
            <Box borderWidth="1px" borderRadius="lg" p="3">
              <Text textStyle="xs" color="fg.muted">
                Files
              </Text>
              <Text textStyle="sm" fontWeight="medium">
                Watermarked until paid
              </Text>
            </Box>
          </Grid>
          <HStack gap="2" color="fg.muted" textStyle="xs">
            <Fingerprint size={13} />
            <Text fontFamily="mono" truncate>
              quote 9f3c1a…e27b · fingerprinted on acceptance
            </Text>
          </HStack>
        </Stack>
      </Box>
    </Box>
  );
}

export default async function LandingPage() {
  const me = await currentFreelancer();
  const primary = me ? { href: "/app", label: "Open dashboard" } : { href: "/signin", label: "Start free" };

  return (
    <Box bg="bg" minH="100dvh">
      <Box as="header" position="sticky" top="0" zIndex="docked" bg="bg/80" backdropFilter="saturate(180%) blur(12px)" borderBottomWidth="1px">
        <Container maxW="6xl" px={{ base: "4", md: "8" }} h="16" display="flex" alignItems="center" justifyContent="space-between">
          <NextLink href="/" aria-label="Lockd home">
            <Logo />
          </NextLink>
          <HStack gap="6" hideBelow="md" textStyle="sm">
            <Link href="#how" color="fg.muted" _hover={{ color: "fg", textDecoration: "none" }}>
              How it works
            </Link>
            <Link href="#clients" color="fg.muted" _hover={{ color: "fg", textDecoration: "none" }}>
              For clients
            </Link>
            <Link href="#pricing" color="fg.muted" _hover={{ color: "fg", textDecoration: "none" }}>
              Pricing
            </Link>
          </HStack>
          <HStack gap="2">
            {!me && (
              <Button asChild variant="ghost" size="sm">
                <NextLink href="/signin">Sign in</NextLink>
              </Button>
            )}
            <Button asChild colorPalette="accent" variant="solid" size="sm">
              <NextLink href={primary.href}>{primary.label}</NextLink>
            </Button>
          </HStack>
        </Container>
      </Box>

      <Section pt={{ base: "14", md: "24" }}>
        <Grid templateColumns={{ base: "1fr", lg: "1.1fr 0.9fr" }} gap={{ base: "12", lg: "16" }} alignItems="center">
          <Stack gap="6">
            <Heading as="h1" fontSize={{ base: "4xl", md: "6xl" }} lineHeight="1.05" letterSpacing="-0.035em" fontWeight="semibold" textWrap="balance">
              Get paid for the work you find yourself.
            </Heading>
            <Text fontSize={{ base: "lg", md: "xl" }} color="fg.muted" maxW="34rem" textWrap="pretty">
              Send a quote link. Your client locks the money by UPI before you start. Deliver, get approved, get paid, with the invoice done for
              you.
            </Text>
            <HStack gap="3" wrap="wrap">
              <Button asChild colorPalette="accent" variant="solid" size="lg">
                <NextLink href={primary.href}>
                  {primary.label} <ArrowRight size={16} />
                </NextLink>
              </Button>
              <Button asChild variant="outline" size="lg">
                <a href="#how">See how it works</a>
              </Button>
            </HStack>
            <Text textStyle="sm" color="fg.subtle">
              1.5% only when you get paid. No subscription.
            </Text>
          </Stack>
          <ExampleDeal />
        </Grid>
      </Section>

      <Section id="how" bg="bg.subtle" borderYWidth="1px">
        <Stack gap="12">
          <Stack gap="3" maxW="2xl">
            <Heading as="h2" fontSize={{ base: "3xl", md: "4xl" }} letterSpacing="-0.03em" fontWeight="semibold">
              From quote to paid in four steps
            </Heading>
            <Text color="fg.muted" fontSize="lg">
              No marketplace and no bidding. You bring the client; Lockd makes sure the money is there before you start.
            </Text>
          </Stack>
          <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} gap={{ base: "8", lg: "6" }}>
            {STEPS.map((s, i) => (
              <Stack key={s.title} gap="3" borderTopWidth="2px" borderColor={i === 1 ? "accent.solid" : "border"} pt="5">
                <HStack gap="2" color={i === 1 ? "accent.fg" : "fg.muted"}>
                  <s.icon size={18} />
                  <Text textStyle="sm" fontWeight="medium" className="tabular">
                    Step {i + 1}
                  </Text>
                </HStack>
                <Text fontWeight="semibold" fontSize="lg">
                  {s.title}
                </Text>
                <Text color="fg.muted" textStyle="sm">
                  {s.text}
                </Text>
              </Stack>
            ))}
          </SimpleGrid>
        </Stack>
      </Section>

      <Section id="clients">
        <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={{ base: "10", md: "16" }}>
          <Stack gap="4">
            <Text textStyle="sm" fontWeight="semibold" color="accent.fg">
              For freelancers
            </Text>
            <Heading as="h2" fontSize={{ base: "2xl", md: "3xl" }} letterSpacing="-0.03em" fontWeight="semibold">
              Stop starting work on a promise.
            </Heading>
            <Text color="fg.muted">
              You see the money locked before you open the design file. If the client vanishes after delivery, it releases to you after 7 days.
              Every job, quote and invoice lives in one dashboard.
            </Text>
          </Stack>
          <Stack gap="4">
            <Text textStyle="sm" fontWeight="semibold" color="accent.fg">
              For clients
            </Text>
            <Heading as="h2" fontSize={{ base: "2xl", md: "3xl" }} letterSpacing="-0.03em" fontWeight="semibold">
              Pay safely, without an account.
            </Heading>
            <Text color="fg.muted">
              Open the link on your phone, accept and pay by UPI. The money is held, not sent, until you approve the work. Something wrong? Freeze
              it and a reviewer decides.
            </Text>
          </Stack>
        </Grid>
      </Section>

      <Section borderTopWidth="1px">
        <Stack gap="12">
          <Heading as="h2" fontSize={{ base: "3xl", md: "4xl" }} letterSpacing="-0.03em" fontWeight="semibold" maxW="2xl">
            Proof, not promises
          </Heading>
          <SimpleGrid columns={{ base: 1, sm: 2, lg: 3 }} columnGap="10" rowGap="10">
            {FEATURES.map((f) => (
              <Stack key={f.title} gap="2">
                <Box color="accent.fg">
                  <f.icon size={20} />
                </Box>
                <Text fontWeight="semibold">{f.title}</Text>
                <Text color="fg.muted" textStyle="sm">
                  {f.text}
                </Text>
              </Stack>
            ))}
          </SimpleGrid>
        </Stack>
      </Section>

      <Section id="pricing" bg="bg.subtle" borderYWidth="1px">
        <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap="10" alignItems="center">
          <Stack gap="3">
            <Heading as="h2" fontSize={{ base: "3xl", md: "4xl" }} letterSpacing="-0.03em" fontWeight="semibold">
              One simple fee
            </Heading>
            <Text color="fg.muted" fontSize="lg">
              Lockd takes 1.5% of the money released to you. Nothing when a quote is declined, nothing per month.
            </Text>
          </Stack>
          <Box borderWidth="1px" borderRadius="2xl" bg="bg.panel" p="8">
            <HStack align="baseline" gap="2">
              <Text fontSize="5xl" fontWeight="semibold" letterSpacing="-0.04em" className="tabular">
                1.5%
              </Text>
              <Text color="fg.muted">of released money</Text>
            </HStack>
            <Stack gap="2" mt="5" textStyle="sm" color="fg.muted">
              <Text>On a ₹20,000 job, that&apos;s ₹300, taken at release.</Text>
              <Text>No subscription, no setup fee, no card needed.</Text>
            </Stack>
            <Button asChild colorPalette="accent" variant="solid" mt="6" w="full">
              <NextLink href={primary.href}>{primary.label}</NextLink>
            </Button>
          </Box>
        </Grid>
      </Section>

      <Box as="footer" py="10">
        <Container maxW="6xl" px={{ base: "4", md: "8" }}>
          <Flex justify="space-between" align="center" gap="4" wrap="wrap">
            <Logo />
            <Text textStyle="sm" color="fg.subtle">
              Prototype · UPI payments are simulated · © 2026 Lockd
            </Text>
          </Flex>
        </Container>
      </Box>
    </Box>
  );
}
