import NextLink from "next/link";
import { Box, Button, Container, Flex, Grid, Stack, Text } from "@chakra-ui/react";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/lockd/Logo";
import { DeliverArt, INK, InkArrow, LockArt, PaidArt, QuoteArt, RisoDefs, SparkCluster, Swash, Spark } from "@/components/landing/Riso";
import { grotesk, serif } from "@/components/landing/fonts";
import "@/components/landing/landing.css";

export const metadata = { title: { absolute: "Lockd — get paid for the work you find yourself" } };

// Where the main button goes. Switch to the waitlist when it exists.
const CTA = { href: "/app", label: "Enter dashboard" };

const PAPER = "#fffcf6";
const SERIF = "var(--font-serif), Georgia, serif";
const SANS = "var(--font-grotesk), system-ui, sans-serif";

const SCENES = [
  { art: <QuoteArt />, title: "Send a quote", text: "One link on WhatsApp with the scope, price and deadline." },
  { art: <LockArt />, title: "They lock the money", text: "Your client pays by UPI. Lockd holds it, not them, not you." },
  { art: <DeliverArt />, title: "Deliver the work", text: "They see a watermarked preview until they approve." },
  { art: <PaidArt />, title: "Get paid", text: "On approval, or after 7 quiet days. Invoice included." },
];

export default function LandingPage() {
  return (
    <Box
      className={`chakra-theme light ${serif.variable} ${grotesk.variable}`}
      bg={PAPER}
      color={INK}
      minH="100dvh"
      position="relative"
      overflowX="clip"
      fontFamily={SANS}
      css={{ "& button, & a": { fontFamily: SANS } }}
    >
      <RisoDefs />

      {/* Top bar */}
      <Flex as="header" justify="space-between" align="center" px={{ base: "5", md: "10" }} pt={{ base: "5", md: "7" }}>
        <NextLink href="/" aria-label="Lockd home">
          <Logo color={INK} />
        </NextLink>
        <Button asChild size="sm" bg={INK} color={PAPER} borderRadius="full" px="4" _hover={{ bg: "#4a43a8" }}>
          <NextLink href={CTA.href}>{CTA.label}</NextLink>
        </Button>
      </Flex>

      {/* Margin prints */}
      <Box position="absolute" top="28" left="16" className="lk-bob" aria-hidden hideBelow="md">
        <SparkCluster width={84} />
      </Box>
      <Box position="absolute" top={{ base: "auto", md: "44" }} bottom={{ base: "auto" }} right={{ base: "2", md: "24" }} hideBelow="md" className="lk-bob" style={{ ["--r" as string]: "10deg", animationDelay: "1.2s" }} aria-hidden opacity={{ base: 0.6, md: 1 }}>
        <svg viewBox="0 0 40 40" width="38" style={{ overflow: "visible" }}>
          <Spark x={20} y={20} s={1.4} tone="mint" />
        </svg>
      </Box>

      {/* Hero */}
      <Container maxW="4xl" px={{ base: "5", md: "8" }} pt={{ base: "16", md: "24" }} pb={{ base: "14", md: "20" }} position="relative" textAlign="center">
        <Stack gap="7" align="center" className="lk-rise">
          <Text textStyle="xs" fontWeight="600" letterSpacing="0.18em" textTransform="uppercase" color="#6b62c9">
            Escrow for freelancers who find their own clients
          </Text>
          <Text as="h1" fontFamily={SERIF} fontWeight="400" fontSize={{ base: "2.5rem", md: "4.3rem" }} lineHeight="1.04" letterSpacing="-0.02em" textWrap="balance">
            Start work only on money that&apos;s already{" "}
            <Box as="span" position="relative" display="inline-block" whiteSpace="nowrap">
              <Box position="absolute" inset={{ base: "-12px -14px -6px", md: "-20px -24px -10px" }} aria-hidden>
                <Swash />
              </Box>
              <Box as="span" position="relative">
                locked.
              </Box>
            </Box>
          </Text>
          <Text fontSize={{ base: "lg", md: "xl" }} lineHeight="1.6" color={INK} opacity={0.72} maxW="2xl" textWrap="pretty">
            Your client pays by UPI before you start. Lockd holds the money until they approve the work, then it&apos;s yours, with the invoice already written.
          </Text>
          <Stack gap="3" align="center">
            <Button asChild size="xl" bg={INK} color={PAPER} borderRadius="full" px="8" _hover={{ bg: "#4a43a8" }}>
              <NextLink href={CTA.href}>
                {CTA.label} <ArrowRight size={18} />
              </NextLink>
            </Button>
            <Text textStyle="sm" color={INK} opacity={0.5}>
              Free to try · 1.5% only when you get paid
            </Text>
          </Stack>
        </Stack>
      </Container>

      {/* How it works, printed */}
      <Container maxW="6xl" px={{ base: "5", md: "8" }} pb={{ base: "16", md: "24" }}>
        <Grid templateColumns={{ base: "1fr 1fr", lg: "1fr auto 1fr auto 1fr auto 1fr" }} gap={{ base: "10", md: "12", lg: "3" }} alignItems="start">
          {SCENES.flatMap((s, i) => {
            const card = (
              <Stack key={s.title} gap="2.5" align="center" textAlign="center">
                <Box w="full" maxW="210px" className="lk-bob" style={{ animationDelay: `${i * 0.7}s` }}>
                  {s.art}
                </Box>
                <Text textStyle="xs" fontWeight="600" letterSpacing="0.16em" color="#6b62c9" mt="2">
                  0{i + 1}
                </Text>
                <Text fontFamily={SERIF} fontSize={{ base: "xl", md: "1.45rem" }} lineHeight="1.15">
                  {s.title}
                </Text>
                <Text textStyle="sm" lineHeight="1.55" color={INK} opacity={0.68} maxW="15rem">
                  {s.text}
                </Text>
              </Stack>
            );
            if (i === SCENES.length - 1) return [card];
            return [
              card,
              <Box key={`a${i}`} hideBelow="lg" pt="20" aria-hidden opacity={0.75}>
                <InkArrow />
              </Box>,
            ];
          })}
        </Grid>
      </Container>

      <Box as="footer" pb="8" px="5">
        <Text textAlign="center" textStyle="xs" color={INK} opacity={0.45}>
          Prototype · UPI payments are simulated · © 2026 Lockd
        </Text>
      </Box>
    </Box>
  );
}
