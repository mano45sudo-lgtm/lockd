import NextLink from "next/link";
import { Box, Button, Container, Flex, Grid, GridItem, HStack, Link, Stack, Text } from "@chakra-ui/react";
import { ArrowRight, Check, Clock, Fingerprint, Lock } from "lucide-react";
import { currentFreelancer } from "@/lib/session";
import { Logo } from "@/components/lockd/Logo";
import {
  ChainBlocks,
  ClientPhone,
  DisputeSplit,
  FingerprintDoc,
  InvoicePaper,
  LaptopBoard,
  SevenDays,
  ShareChat,
  UpiPhone,
  WatermarkArt,
} from "@/components/landing/Illustrations";
import { display } from "@/components/landing/fonts";
import "@/components/landing/landing.css";

export const metadata = { title: { absolute: "Lockd — get paid for the work you find yourself" } };

const C = {
  ink: "#0e0d1f",
  indigo: "#4f46e5",
  lime: "#c8f560",
  orange: "#ff6a3d",
  lav: "#ece9ff",
  mist: "#f4f4f6",
};

const STEPS = [
  { n: "01", title: "Quote", text: "Send one link with scope, price and deadline. Share it on WhatsApp." },
  { n: "02", title: "Lock", text: "Your client pays by UPI. The money waits with Lockd, not with either side." },
  { n: "03", title: "Deliver", text: "Upload the work. Your client sees watermarked previews." },
  { n: "04", title: "Release", text: "They approve, or 7 quiet days pass. The money is yours." },
];

const TICKER = ["Quote", "Lock", "Deliver", "Release", "Invoice"];

/** Big uppercase display heading. */
function Display({ children, size = { base: "2.5rem", md: "4.5rem" }, ...rest }: { children: React.ReactNode; size?: React.ComponentProps<typeof Text>["fontSize"] } & React.ComponentProps<typeof Text>) {
  return (
    <Text as="h2" className="lk-display" fontSize={size} {...rest}>
      {children}
    </Text>
  );
}

/** One bento tile on a solid colour ground. */
function Tile({
  title,
  text,
  art,
  bg,
  dark = false,
  artPad = "6",
  ...grid
}: { title: string; text: string; art: React.ReactNode; bg: string; dark?: boolean; artPad?: string } & React.ComponentProps<typeof GridItem>) {
  return (
    <GridItem bg={bg} color={dark ? "white" : C.ink} borderRadius="28px" overflow="hidden" display="flex" flexDirection="column" {...grid}>
      <Flex flex="1" align="center" justify="center" p={artPad} minH="44">
        {art}
      </Flex>
      <Stack gap="1.5" px="7" pb="7">
        <Text className="lk-display" fontSize="xl" lineHeight="1">
          {title}
        </Text>
        <Text textStyle="sm" opacity={0.75} maxW="sm">
          {text}
        </Text>
      </Stack>
    </GridItem>
  );
}

/** A tilted deal slip in the hero. */
function Slip({ r, delay, children, ...rest }: { r: string; delay: string; children: React.ReactNode } & React.ComponentProps<typeof Box>) {
  return (
    <Box className="lk-slip" style={{ ["--r" as string]: r, animationDelay: delay }} borderRadius="24px" boxShadow="0 30px 60px -20px rgba(0,0,0,0.55)" {...rest}>
      {children}
    </Box>
  );
}

export default async function LandingPage() {
  const me = await currentFreelancer();
  const primary = me ? { href: "/app", label: "Open dashboard" } : { href: "/signin", label: "Start free" };

  return (
    <Box className={`lk chakra-theme light ${display.variable}`} bg="white" color={C.ink} minH="100dvh" overflowX="clip">
      {/* Navigation */}
      <Box as="header" position="sticky" top="0" zIndex="sticky" bg="rgba(255,255,255,0.88)" backdropFilter="saturate(180%) blur(12px)" borderBottomWidth="1px" borderColor="blackAlpha.100">
        <Container maxW="7xl" px={{ base: "4", md: "8" }} h="16" display="flex" alignItems="center" justifyContent="space-between">
          <NextLink href="/" aria-label="Lockd home">
            <Logo />
          </NextLink>
          <HStack gap="8" hideBelow="md" textStyle="sm" fontWeight="medium">
            {[
              ["#how", "How it works"],
              ["#proof", "Features"],
              ["#pricing", "Pricing"],
            ].map(([href, label]) => (
              <Link key={href} href={href} color="blackAlpha.700" _hover={{ color: C.ink, textDecoration: "none" }}>
                {label}
              </Link>
            ))}
          </HStack>
          <HStack gap="2">
            {!me && (
              <Button asChild variant="ghost" size="sm" color={C.ink}>
                <NextLink href="/signin">Sign in</NextLink>
              </Button>
            )}
            <Button asChild size="sm" bg={C.ink} color="white" borderRadius="full" px="4" _hover={{ bg: C.indigo }}>
              <NextLink href={primary.href}>{primary.label}</NextLink>
            </Button>
          </HStack>
        </Container>
      </Box>

      {/* Hero */}
      <Box as="section" bg={C.ink} color="white" position="relative" overflow="hidden">
        <Box position="absolute" inset="0" aria-hidden opacity="0.6" backgroundImage={`radial-gradient(ellipse at 85% 30%, rgba(79,70,229,0.55), transparent 55%)`} />
        <Container maxW="7xl" px={{ base: "4", md: "8" }} py={{ base: "14", md: "24" }} position="relative">
          <Grid templateColumns={{ base: "1fr", lg: "1.25fr 0.75fr" }} gap={{ base: "14", lg: "10" }} alignItems="center">
            <Stack gap="8">
              <HStack alignSelf="start" gap="2" bg="whiteAlpha.100" borderWidth="1px" borderColor="whiteAlpha.200" borderRadius="full" px="3.5" py="1.5" textStyle="sm">
                <Box w="2" h="2" borderRadius="full" bg={C.lime} />
                Escrow for freelancers who find their own clients
              </HStack>
              <Text as="h1" className="lk-display" fontSize={{ base: "2.6rem", sm: "3.6rem", md: "4.6rem", xl: "4.8rem" }}>
                <Box as="span" color={C.lime}>
                  ₹
                </Box>{" "}
                Get paid
                <br />
                for the work
                <br />
                you{" "}
                <Box as="span" color={C.lime}>
                  find.
                </Box>
              </Text>
              <Text fontSize={{ base: "lg", md: "xl" }} color="whiteAlpha.800" maxW="xl" textWrap="pretty">
                Send a quote link. Your client locks the money by UPI before you start. You deliver, they approve, you get paid, with the invoice done for you.
              </Text>
              <Flex gap="3" wrap="wrap">
                <Button asChild size="xl" bg={C.lime} color={C.ink} borderRadius="full" px="7" fontWeight="bold" _hover={{ bg: "#d8ff7a" }}>
                  <NextLink href={primary.href}>
                    {primary.label} <ArrowRight size={18} />
                  </NextLink>
                </Button>
                <Button asChild size="xl" variant="outline" color="white" borderColor="whiteAlpha.400" borderRadius="full" px="7" _hover={{ bg: "whiteAlpha.100" }}>
                  <a href="#how">How it works</a>
                </Button>
              </Flex>
              <Text textStyle="sm" color="whiteAlpha.600">
                1.5% only when you get paid · no subscription · no card
              </Text>
            </Stack>

            {/* Deal slips */}
            <Box position="relative" h={{ base: "400px", md: "460px" }} maxW="460px" w="full" mx="auto" aria-label="Example deal">
              <Slip r="-5deg" delay="0.15s" position="absolute" top="0" left={{ base: "0", md: "4" }} right={{ base: "6", md: "0" }} bg={C.lime} color={C.ink} p={{ base: "6", md: "8" }}>
                <HStack justify="space-between">
                  <HStack gap="2" fontWeight="bold" textStyle="sm" letterSpacing="0.12em">
                    <Lock size={16} /> LOCKED
                  </HStack>
                  <Text textStyle="xs" fontWeight="medium" opacity={0.7}>
                    Example deal
                  </Text>
                </HStack>
                <Text className="lk-display tabular" fontSize={{ base: "2.6rem", md: "3.4rem" }} mt="4" whiteSpace="nowrap">
                  ₹32,000
                </Text>
                <Text mt="3" fontWeight="semibold">
                  Kaveri Foods · Packaging design
                </Text>
                <Text textStyle="sm" opacity={0.7}>
                  Held in escrow until the work is approved
                </Text>
              </Slip>
              <Slip r="4deg" delay="0.35s" position="absolute" bottom={{ base: "16", md: "14" }} left={{ base: "-2", md: "-6" }} w={{ base: "230px", md: "260px" }} bg="white" color={C.ink} p="5">
                <HStack gap="2" textStyle="xs" fontWeight="bold" letterSpacing="0.12em" color={C.indigo}>
                  <Fingerprint size={14} /> QUOTE ACCEPTED
                </HStack>
                <Text mt="2" fontWeight="semibold">
                  Terms locked in
                </Text>
                <Text mt="1" fontFamily="mono" textStyle="xs" color="blackAlpha.600">
                  fingerprint 9f3c1a…e27b
                </Text>
                <HStack mt="3" gap="1.5" textStyle="xs" color="green.600" fontWeight="medium">
                  <Check size={14} /> Can&apos;t be edited later
                </HStack>
              </Slip>
              <Slip r="-3deg" delay="0.55s" position="absolute" bottom="0" right={{ base: "0", md: "-4" }} w={{ base: "190px", md: "210px" }} bg={C.orange} color={C.ink} p="5">
                <HStack gap="2" textStyle="xs" fontWeight="bold" letterSpacing="0.12em">
                  <Clock size={14} /> AUTO-RELEASE
                </HStack>
                <Text className="lk-display" fontSize="2.1rem" mt="2" whiteSpace="nowrap">
                  7 days
                </Text>
                <Text textStyle="xs" mt="1" opacity={0.8}>
                  Paid even if the client goes quiet
                </Text>
              </Slip>
            </Box>
          </Grid>
        </Container>
      </Box>

      {/* Ticker */}
      <Box bg={C.lime} color={C.ink} py="4" overflow="hidden" borderY="2px solid" borderColor={C.ink} aria-hidden>
        <Flex className="lk-marquee" w="max-content" gap="10">
          {[0, 1, 2, 3].map((k) => (
            <Flex key={k} gap="10" align="center">
              {TICKER.map((t) => (
                <HStack key={t} gap="10">
                  <Text className="lk-display" fontSize={{ base: "1.6rem", md: "2.2rem" }}>
                    {t}
                  </Text>
                  <Text className="lk-display" fontSize={{ base: "1.6rem", md: "2.2rem" }} color={C.indigo}>
                    ₹
                  </Text>
                </HStack>
              ))}
            </Flex>
          ))}
        </Flex>
      </Box>

      {/* How it works */}
      <Box as="section" id="how" scrollMarginTop="16" bg={C.indigo} color="white" py={{ base: "16", md: "28" }}>
        <Container maxW="7xl" px={{ base: "4", md: "8" }}>
          <Grid templateColumns={{ base: "1fr", lg: "1fr 1fr" }} gap="8" alignItems="end" mb={{ base: "12", md: "20" }}>
            <Display>Follow the money.</Display>
            <Text fontSize={{ base: "md", md: "lg" }} color="whiteAlpha.800" maxW="lg">
              No marketplace, no bidding. You bring the client. Lockd makes sure the money exists before you start, and that it reaches you when you&apos;re done.
            </Text>
          </Grid>
          <Grid templateColumns={{ base: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" }} gap={{ base: "10", lg: "8" }}>
            {STEPS.map((s, i) => (
              <Stack key={s.n} gap="4" borderTopWidth="2px" borderColor={i === 1 ? C.lime : "whiteAlpha.400"} pt="6">
                <Text className="lk-display" fontSize={{ base: "3.5rem", md: "4.5rem" }} color={i === 1 ? C.lime : "whiteAlpha.500"}>
                  {s.n}
                </Text>
                <Text className="lk-display" fontSize="2xl">
                  {s.title}
                </Text>
                <Text color="whiteAlpha.800">{s.text}</Text>
              </Stack>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Features bento */}
      <Box as="section" id="proof" scrollMarginTop="16" py={{ base: "16", md: "28" }}>
        <Container maxW="7xl" px={{ base: "4", md: "8" }}>
          <Grid templateColumns={{ base: "1fr", lg: "1fr 1fr" }} gap="8" alignItems="end" mb={{ base: "10", md: "16" }}>
            <Display>
              Proof,
              <br />
              not promises.
            </Display>
            <Text fontSize={{ base: "md", md: "lg" }} color="blackAlpha.700" maxW="lg">
              Every deal leaves something you can point to: a watermark, a fingerprint, a timer, a receipt.
            </Text>
          </Grid>
          <Grid templateColumns={{ base: "1fr", md: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" }} gap="4">
            <Tile
              colSpan={{ base: 1, md: 2 }}
              rowSpan={{ base: 1, lg: 2 }}
              bg={C.lav}
              title="Watermarked till paid"
              text="Your client sees a preview. Originals unlock only when the money is released. Hover the artwork to release it."
              art={
                <Box w="full" maxW="md" aspectRatio="400 / 260" borderRadius="xl" boxShadow="0 30px 60px -30px rgba(30,27,75,0.55)">
                  <WatermarkArt />
                </Box>
              }
            />
            <Tile bg={C.lime} title="Share on WhatsApp" text="One link with the scope, price and deadline." art={<ShareChat />} />
            <Tile rowSpan={{ base: 1, lg: 2 }} bg={C.ink} dark title="Locked by UPI" text="The client pays Lockd escrow, not you, and not a stranger." art={<UpiPhone />} artPad="8" />
            <Tile bg={C.mist} title="Fingerprinted quote" text="Accepting freezes the terms. Nobody can edit them later." art={<FingerprintDoc />} />
            <Tile colSpan={{ base: 1, md: 2 }} bg={C.orange} title="7 days quiet = paid" text="If the client goes silent after delivery, the money releases to you anyway." art={<SevenDays />} />
            <Tile bg={C.lav} title="Invoice, done" text="Generated from the quote the moment you deliver." art={<InvoicePaper />} />
            <Tile bg={C.mist} title="Fair disputes" text="Either side can freeze it. A reviewer splits it fairly." art={<DisputeSplit />} />
            <Tile
              colSpan={{ base: 1, md: 2, lg: 4 }}
              bg={C.indigo}
              dark
              title="Recorded on-chain"
              text="Each step can be written to a smart contract, so the rules hold even against Lockd."
              art={
                <Box w="full" maxW="3xl" overflowX="auto">
                  <Box minW="520px">
                    <ChainBlocks />
                  </Box>
                </Box>
              }
            />
          </Grid>
        </Container>
      </Box>

      {/* Two sides */}
      <Box as="section" bg={C.lime} color={C.ink} py={{ base: "16", md: "28" }}>
        <Container maxW="7xl" px={{ base: "4", md: "8" }}>
          <Display mb={{ base: "10", md: "16" }}>
            Two sides.
            <br />
            One lock.
          </Display>
          <Grid templateColumns={{ base: "1fr", lg: "1fr auto 1fr" }} gap={{ base: "4", lg: "6" }} alignItems="stretch">
            {[
              { who: "For you, the freelancer", head: "Start work on money that already exists.", text: "Every job, quote and invoice in one dashboard, with the locked total always on top.", art: <LaptopBoard /> },
              null,
              { who: "For your client", head: "Pay safely, without an account.", text: "Open the link, accept, pay by UPI. The money is held, not sent, until they approve.", art: <ClientPhone /> },
            ].map((card, i) =>
              card ? (
                <Stack key={i} bg="white" borderRadius="28px" overflow="hidden" gap="0">
                  <Box bg={C.mist} px="8" pt="8">
                    {card.art}
                  </Box>
                  <Stack gap="2" p="8">
                    <Text textStyle="sm" fontWeight="bold" color={C.indigo}>
                      {card.who}
                    </Text>
                    <Text className="lk-display" fontSize={{ base: "xl", md: "2xl" }} lineHeight="1.05">
                      {card.head}
                    </Text>
                    <Text color="blackAlpha.700">{card.text}</Text>
                  </Stack>
                </Stack>
              ) : (
                <Flex key={i} align="center" justify="center" aria-hidden>
                  <Box w="20" h="20" borderRadius="full" bg={C.ink} color={C.lime} display="grid" placeItems="center">
                    <Lock size={30} />
                  </Box>
                </Flex>
              ),
            )}
          </Grid>
        </Container>
      </Box>

      {/* Pricing */}
      <Box as="section" id="pricing" scrollMarginTop="16" bg={C.ink} color="white" py={{ base: "16", md: "28" }}>
        <Container maxW="7xl" px={{ base: "4", md: "8" }}>
          <Grid templateColumns={{ base: "1fr", md: "1.1fr 0.9fr" }} gap={{ base: "12", md: "16" }} alignItems="center">
            <Stack gap="6">
              <Text className="lk-display" fontSize={{ base: "6rem", md: "10rem" }} color={C.lime} lineHeight="0.85">
                1.5%
              </Text>
              <Display size={{ base: "2rem", md: "3rem" }}>Only when you&apos;re paid.</Display>
              <Text fontSize="lg" color="whiteAlpha.800" maxW="lg">
                Lockd takes 1.5% of the money released to you. Nothing when a quote is declined, nothing per month.
              </Text>
              <Box>
                <Button asChild size="xl" bg={C.lime} color={C.ink} borderRadius="full" px="7" fontWeight="bold" _hover={{ bg: "#d8ff7a" }}>
                  <NextLink href={primary.href}>
                    {primary.label} <ArrowRight size={18} />
                  </NextLink>
                </Button>
              </Box>
            </Stack>
            <Box
              mx="auto"
              w="full"
              maxW="sm"
              bg="white"
              color={C.ink}
              borderTopRadius="2xl"
              px="8"
              pt="8"
              pb="10"
              transform={{ md: "rotate(2deg)" }}
              css={{
                maskImage: "conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) bottom / 20px 51% repeat-x, linear-gradient(#000 0 0) top / 100% calc(100% - 9px) no-repeat",
              }}
              fontFamily="mono"
              textStyle="sm"
            >
              <Text textAlign="center" className="lk-display" fontSize="xl" mb="1">
                Lockd
              </Text>
              <Text textAlign="center" color="blackAlpha.600" textStyle="xs" mb="6">
                Example: logo design job
              </Text>
              {[
                ["Client locks", "₹20,000"],
                ["Held in escrow", "until approval"],
                ["Lockd fee (1.5%)", "− ₹300"],
              ].map(([k, v]) => (
                <Flex key={k} justify="space-between" py="2.5" borderBottomWidth="1px" borderStyle="dashed" borderColor="blackAlpha.300">
                  <Text color="blackAlpha.700">{k}</Text>
                  <Text className="tabular">{v}</Text>
                </Flex>
              ))}
              <Flex justify="space-between" pt="4" fontWeight="bold" fontSize="lg">
                <Text>You receive</Text>
                <Text className="tabular" color={C.indigo}>
                  ₹19,700
                </Text>
              </Flex>
            </Box>
          </Grid>
        </Container>
      </Box>

      {/* Closing */}
      <Box as="section" bg={C.orange} color={C.ink} py={{ base: "16", md: "24" }}>
        <Container maxW="7xl" px={{ base: "4", md: "8" }}>
          <Flex direction={{ base: "column", md: "row" }} gap="8" justify="space-between" align={{ base: "start", md: "end" }}>
            <Display size={{ base: "2.6rem", md: "5rem" }} maxW="4xl">
              Your next quote,
              <br />
              already locked.
            </Display>
            <Button asChild size="xl" bg={C.ink} color="white" borderRadius="full" px="8" flexShrink="0" _hover={{ bg: C.indigo }}>
              <NextLink href={primary.href}>
                {primary.label} <ArrowRight size={18} />
              </NextLink>
            </Button>
          </Flex>
        </Container>
      </Box>

      <Box as="footer" py="10" bg={C.ink} color="whiteAlpha.700">
        <Container maxW="7xl" px={{ base: "4", md: "8" }}>
          <Flex justify="space-between" align="center" gap="4" wrap="wrap">
            <Logo color="white" />
            <Text textStyle="sm">Prototype · UPI payments are simulated · examples on this page are illustrative · © 2026 Lockd</Text>
          </Flex>
        </Container>
      </Box>
    </Box>
  );
}
