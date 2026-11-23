import NextLink from "next/link";
import { Box, Button, Container, Flex, Grid, Stack, Text } from "@chakra-ui/react";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/lockd/Logo";
import { CrayonArrow, CrayonDefs, DeliverScene, INK, LockScene, PaidScene, QuoteScene, ScribbleRing, Stars, Swirl, Zigzag } from "@/components/landing/Crayon";
import { hand } from "@/components/landing/fonts";
import "@/components/landing/landing.css";

export const metadata = { title: { absolute: "Lockd — get paid for the work you find yourself" } };

// Where the main button goes. Switch to the waitlist when it exists.
const CTA = { href: "/app", label: "Enter dashboard" };

const PAPER = "#fffdf8";

const SCENES = [
  { art: <QuoteScene />, title: "send a quote", text: "One link on WhatsApp with scope, price and deadline." },
  { art: <LockScene />, title: "client locks ₹", text: "They pay by UPI. Lockd holds it, not them, not you." },
  { art: <DeliverScene />, title: "deliver the work", text: "They see a watermarked preview until they approve." },
  { art: <PaidScene />, title: "get paid!", text: "On approval, or after 7 quiet days. Invoice included." },
];

/** Handwritten text. */
function Hand({ children, ...rest }: { children: React.ReactNode } & React.ComponentProps<typeof Text>) {
  return (
    <Text fontFamily="var(--font-hand), 'Caveat', cursive" fontWeight="700" color={INK} lineHeight="1" {...rest}>
      {children}
    </Text>
  );
}

export default function LandingPage() {
  return (
    <Box className={`chakra-theme light ${hand.variable}`} bg={PAPER} color={INK} minH="100dvh" position="relative" overflowX="clip">
      <CrayonDefs />

      {/* Top bar */}
      <Flex as="header" justify="space-between" align="center" px={{ base: "5", md: "10" }} pt={{ base: "5", md: "7" }}>
        <NextLink href="/" aria-label="Lockd home">
          <Logo color={INK} />
        </NextLink>
        <Button asChild colorPalette="accent" variant="solid" size="sm" borderRadius="full" px="4">
          <NextLink href={CTA.href}>{CTA.label}</NextLink>
        </Button>
      </Flex>

      {/* Margin doodles */}
      <Box position="absolute" top={{ base: "20", md: "28" }} left={{ base: "-2", md: "16" }} className="lk-bob" aria-hidden opacity={{ base: 0.7, md: 1 }}>
        <Stars width={80} />
      </Box>
      <Box position="absolute" top={{ base: "64", md: "40" }} right={{ base: "-3", md: "20" }} className="lk-bob" style={{ ["--r" as string]: "12deg" }} aria-hidden opacity={{ base: 0.7, md: 1 }}>
        <Swirl width={64} />
      </Box>

      {/* Hero */}
      <Container maxW="4xl" px={{ base: "5", md: "8" }} pt={{ base: "16", md: "24" }} pb={{ base: "14", md: "20" }} position="relative" textAlign="center">
        <Stack gap="7" align="center" className="lk-rise">
          <Hand fontSize={{ base: "1.5rem", md: "1.75rem" }} color="#6d5fd6" transform="rotate(-2deg)">
            for freelancers who find their own clients
          </Hand>
          <Text as="h1" fontSize={{ base: "2.4rem", md: "4rem" }} lineHeight="1.05" letterSpacing="-0.04em" fontWeight="semibold" textWrap="balance">
            Start work only on money that&apos;s already{" "}
            <Box as="span" position="relative" display="inline-block" whiteSpace="nowrap">
              <Box position="absolute" inset={{ base: "-10px -14px", md: "-14px -22px" }} aria-hidden>
                <ScribbleRing />
              </Box>
              <Box as="span" position="relative">
                locked.
              </Box>
            </Box>
          </Text>
          <Text fontSize={{ base: "lg", md: "xl" }} color={INK} opacity={0.75} maxW="2xl" textWrap="pretty">
            Your client pays by UPI before you start. Lockd holds the money until they approve the work, then it&apos;s yours, invoice and all.
          </Text>
          <Flex align="center" gap="3" position="relative">
            <Button asChild colorPalette="accent" variant="solid" size="xl" borderRadius="full" px="8">
              <NextLink href={CTA.href}>
                {CTA.label} <ArrowRight size={18} />
              </NextLink>
            </Button>
            <Flex position="absolute" left="100%" top="-6" align="end" gap="1" ml="2" hideBelow="md" aria-hidden>
              <Box transform="scaleX(-1) rotate(-10deg)">
                <CrayonArrow width={56} curve />
              </Box>
              <Hand fontSize="1.4rem" transform="rotate(6deg)" whiteSpace="nowrap" mb="6">
                free to try!
              </Hand>
            </Flex>
          </Flex>
          <Text textStyle="sm" color={INK} opacity={0.5}>
            1.5% only when you get paid · no subscription
          </Text>
        </Stack>
      </Container>

      {/* How it works, drawn */}
      <Container maxW="6xl" px={{ base: "5", md: "8" }} pb={{ base: "16", md: "24" }} position="relative">
        <Box position="absolute" top="-6" left={{ base: "4", md: "10" }} aria-hidden transform="rotate(-6deg)">
          <Zigzag width={80} />
        </Box>
        <Grid templateColumns={{ base: "1fr 1fr", lg: "1fr auto 1fr auto 1fr auto 1fr" }} gap={{ base: "8", md: "10", lg: "2" }} alignItems="start">
          {SCENES.flatMap((s, i) => {
            const card = (
              <Stack key={s.title} gap="2" align="center" textAlign="center">
                <Box w="full" maxW="220px" className="lk-bob" style={{ animationDelay: `${i * 0.7}s` }}>
                  {s.art}
                </Box>
                <Hand fontSize={{ base: "1.6rem", md: "1.9rem" }}>
                  {i + 1}. {s.title}
                </Hand>
                <Text textStyle="sm" color={INK} opacity={0.7} maxW="15rem">
                  {s.text}
                </Text>
              </Stack>
            );
            if (i === SCENES.length - 1) return [card];
            return [
              card,
              <Box key={`a${i}`} hideBelow="lg" pt="16" aria-hidden opacity={0.8}>
                <CrayonArrow width={48} />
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
