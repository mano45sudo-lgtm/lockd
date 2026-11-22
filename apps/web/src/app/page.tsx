import NextLink from "next/link";
import { Box, Button, Container, Flex, Grid, GridItem, HStack, Heading, Link, Stack, Text } from "@chakra-ui/react";
import { ArrowRight, CircleCheck, Clock, FileCheck2, Fingerprint, Lock, Send } from "lucide-react";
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
import "@/components/landing/landing.css";

export const metadata = { title: { absolute: "Lockd — get paid for the work you find yourself" } };

const JOURNEY = [
  { title: "Quote", text: "You send one link with scope, price and deadline.", icon: Send },
  { title: "Lock", text: "Your client pays by UPI. The money waits with Lockd.", icon: Lock },
  { title: "Deliver", text: "They see watermarked previews of your work.", icon: FileCheck2 },
  { title: "Release", text: "They approve, or 7 quiet days pass. You're paid.", icon: CircleCheck },
];

/** A floating status chip around the hero lock. */
function Chip({ icon, children, delay, ...pos }: { icon: React.ReactNode; children: React.ReactNode; delay: string } & React.ComponentProps<typeof Box>) {
  return (
    <Box position="absolute" zIndex="1" hideBelow="lg" {...pos}>
      <HStack
        className="lk-chip"
        style={{ animationDelay: delay }}
        gap="2"
        bg="bg.panel"
        borderWidth="1px"
        borderRadius="full"
        px="3.5"
        py="2"
        boxShadow="0 12px 30px -12px rgba(30, 27, 75, 0.3)"
        textStyle="sm"
        fontWeight="medium"
        whiteSpace="nowrap"
      >
        {icon}
        {children}
      </HStack>
    </Box>
  );
}

/** One bento tile: an illustration stage over a caption. */
function Tile({
  title,
  text,
  art,
  tone = "bg.subtle",
  dark = false,
  artPad = "6",
  ...grid
}: {
  title: string;
  text: string;
  art: React.ReactNode;
  tone?: string;
  dark?: boolean;
  artPad?: string;
} & React.ComponentProps<typeof GridItem>) {
  return (
    <GridItem
      borderWidth={dark ? "0" : "1px"}
      borderRadius="3xl"
      overflow="hidden"
      bg={dark ? "#0f0e1a" : "bg.panel"}
      color={dark ? "white" : undefined}
      display="flex"
      flexDirection="column"
      {...grid}
    >
      <Flex flex="1" align="center" justify="center" bg={dark ? "transparent" : tone} p={artPad} minH="40">
        {art}
      </Flex>
      <Stack gap="1" p="6" pt="5">
        <Text fontWeight="semibold" fontSize="lg" letterSpacing="-0.01em">
          {title}
        </Text>
        <Text textStyle="sm" color={dark ? "whiteAlpha.700" : "fg.muted"}>
          {text}
        </Text>
      </Stack>
    </GridItem>
  );
}

function SectionHead({ title, text }: { title: string; text?: string }) {
  return (
    <Stack gap="3" maxW="2xl">
      <Heading as="h2" fontSize={{ base: "3xl", md: "5xl" }} lineHeight="1.05" letterSpacing="-0.035em" fontWeight="semibold" textWrap="balance">
        {title}
      </Heading>
      {text && (
        <Text color="fg.muted" fontSize={{ base: "md", md: "lg" }} textWrap="pretty">
          {text}
        </Text>
      )}
    </Stack>
  );
}

export default async function LandingPage() {
  const me = await currentFreelancer();
  const primary = me ? { href: "/app", label: "Open dashboard" } : { href: "/signin", label: "Start free" };

  return (
    <Box bg="bg" minH="100dvh" overflowX="clip">
      {/* Navigation */}
      <Box as="header" position="sticky" top="0" zIndex="sticky" bg="bg/80" backdropFilter="saturate(180%) blur(12px)" borderBottomWidth="1px">
        <Container maxW="6xl" px={{ base: "4", md: "8" }} h="16" display="flex" alignItems="center" justifyContent="space-between">
          <NextLink href="/" aria-label="Lockd home">
            <Logo />
          </NextLink>
          <HStack gap="7" hideBelow="md" textStyle="sm">
            {[
              ["#how", "How it works"],
              ["#proof", "What's inside"],
              ["#pricing", "Pricing"],
            ].map(([href, label]) => (
              <Link key={href} href={href} color="fg.muted" _hover={{ color: "fg", textDecoration: "none" }}>
                {label}
              </Link>
            ))}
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

      {/* Hero: the page opens on the lock itself */}
      <Box as="section" pt={{ base: "10", md: "16" }} pb={{ base: "16", md: "24" }}>
        <Container maxW="6xl" px={{ base: "4", md: "8" }}>
          <Box position="relative" maxW="4xl" mx="auto">
            {/* Shackle */}
            <Flex justify="center" mb={{ base: "-20px", md: "-28px" }} position="relative" zIndex="0" aria-hidden>
              <Box className="lk-shackle" w={{ base: "200px", md: "300px" }} h={{ base: "110px", md: "160px" }}>
                <svg viewBox="0 0 300 160" width="100%" height="100%">
                  <path d="M 52 160 V 110 a 98 98 0 0 1 196 0 V 160" fill="none" stroke="var(--chakra-colors-accent-solid)" strokeWidth="40" />
                  <path d="M 52 160 V 110 a 98 98 0 0 1 196 0 V 160" fill="none" stroke="white" strokeOpacity="0.18" strokeWidth="6" transform="translate(-9 0)" />
                </svg>
              </Box>
            </Flex>

            {/* Lock body, which carries the hero copy and action */}
            <Box
              position="relative"
              zIndex="1"
              bg="accent.solid"
              color="white"
              borderRadius={{ base: "3xl", md: "48px" }}
              px={{ base: "6", md: "16" }}
              pt={{ base: "10", md: "16" }}
              pb={{ base: "12", md: "20" }}
              textAlign="center"
              overflow="hidden"
              boxShadow="0 40px 80px -40px color-mix(in oklch, var(--chakra-colors-accent-solid) 70%, transparent)"
            >
              <Box position="absolute" inset="0" opacity="0.5" aria-hidden backgroundImage="radial-gradient(circle at 20% 0%, rgba(255,255,255,0.18), transparent 45%)" />
              <Stack position="relative" gap="6" align="center">
                <HStack gap="2" bg="whiteAlpha.200" borderRadius="full" px="3" py="1" textStyle="xs" fontWeight="medium">
                  <Lock size={12} /> Escrow for freelancers who find their own clients
                </HStack>
                <Heading
                  as="h1"
                  color="white"
                  fontSize={{ base: "4xl", sm: "5xl", md: "7xl" }}
                  lineHeight="1"
                  letterSpacing="-0.04em"
                  fontWeight="semibold"
                  textWrap="balance"
                  maxW="3xl"
                >
                  Get paid for the work you find yourself.
                </Heading>
                <Text fontSize={{ base: "md", md: "xl" }} color="whiteAlpha.800" maxW="2xl" textWrap="pretty">
                  Your client locks the money by UPI before you start. It waits here, safe from both sides, until the work is approved.
                </Text>
                <Flex gap="3" wrap="wrap" justify="center">
                  <Button asChild size="lg" bg="white" color="#312e81" _hover={{ bg: "whiteAlpha.900" }}>
                    <NextLink href={primary.href}>
                      {primary.label} <ArrowRight size={16} />
                    </NextLink>
                  </Button>
                  <Button asChild size="lg" variant="outline" color="white" borderColor="whiteAlpha.500" _hover={{ bg: "whiteAlpha.200" }}>
                    <a href="#how">See how it works</a>
                  </Button>
                </Flex>
                <Text textStyle="sm" color="whiteAlpha.700">
                  1.5% only when you get paid · no subscription
                </Text>
              </Stack>
              {/* Keyhole */}
              <Box position="absolute" left="50%" bottom={{ base: "3", md: "5" }} transform="translateX(-50%)" aria-hidden opacity="0.35">
                <svg width="22" height="34" viewBox="0 0 22 34">
                  <circle cx="11" cy="10" r="9" fill="#1e1b4b" />
                  <path d="M 6 14 L 16 14 L 14 34 L 8 34 Z" fill="#1e1b4b" />
                </svg>
              </Box>
            </Box>

            <Chip icon={<Fingerprint size={16} color="var(--chakra-colors-accent-fg)" />} delay="0.5s" top="34%" left="-12%">
              Quote accepted · fingerprinted
            </Chip>
            <Chip icon={<Lock size={16} color="var(--chakra-colors-accent-fg)" />} delay="0.7s" top="22%" right="-10%">
              <Text as="span" className="tabular">₹32,000</Text> locked by UPI
            </Chip>
            <Chip icon={<FileCheck2 size={16} color="var(--chakra-colors-orange-500)" />} delay="0.9s" bottom="10%" left="-8%">
              Delivered · watermarked
            </Chip>
            <Chip icon={<Clock size={16} color="var(--chakra-colors-green-500)" />} delay="1.1s" bottom="22%" right="-13%">
              Auto-release in 7 days
            </Chip>
          </Box>
        </Container>
      </Box>

      {/* The money's journey */}
      <Box as="section" id="how" scrollMarginTop="16" py={{ base: "16", md: "24" }} bg="bg.subtle" borderYWidth="1px">
        <Container maxW="6xl" px={{ base: "4", md: "8" }}>
          <Stack gap={{ base: "10", md: "16" }}>
            <SectionHead title="Follow the money." text="No marketplace, no bidding. You bring the client. Lockd makes sure the money exists before you start, and that it reaches you when you're done." />

            {/* Desktop: horizontal track with a travelling coin */}
            <Box hideBelow="md" position="relative" px="8">
              <Box position="absolute" top="7" left="calc(2rem + 12.5% - 28px)" right="calc(2rem + 12.5% - 28px)" h="2px" bg="border" aria-hidden>
                <Box position="absolute" inset="0" bg="accent.solid" opacity="0.25" />
                <Box className="lk-coin" position="absolute" top="-13px" ml="-14px" w="7" h="7" borderRadius="full" bg="accent.solid" color="accent.contrast" display="grid" placeItems="center" fontSize="sm" fontWeight="bold" boxShadow="md">
                  ₹
                </Box>
              </Box>
              <Grid templateColumns="repeat(4, 1fr)" gap="6" position="relative">
                {JOURNEY.map((s, i) => (
                  <Stack key={s.title} align="center" textAlign="center" gap="3">
                    <Box w="14" h="14" borderRadius="2xl" bg={i === 1 ? "accent.solid" : "bg.panel"} color={i === 1 ? "accent.contrast" : "accent.fg"} borderWidth={i === 1 ? "0" : "1px"} display="grid" placeItems="center" className={i === 1 ? "lk-pulse" : undefined}>
                      <s.icon size={22} />
                    </Box>
                    <Text fontWeight="semibold" fontSize="xl" letterSpacing="-0.02em">
                      {s.title}
                    </Text>
                    <Text color="fg.muted" textStyle="sm" maxW="56">
                      {s.text}
                    </Text>
                  </Stack>
                ))}
              </Grid>
            </Box>

            {/* Phone: vertical track */}
            <Box hideFrom="md" position="relative" pl="16">
              <Box position="absolute" left="7" top="7" bottom="7" w="2px" bg="border" aria-hidden>
                <Box className="lk-coin-y" position="absolute" left="-13px" mt="-14px" w="7" h="7" borderRadius="full" bg="accent.solid" color="accent.contrast" display="grid" placeItems="center" fontSize="sm" fontWeight="bold">
                  ₹
                </Box>
              </Box>
              <Stack gap="8">
                {JOURNEY.map((s, i) => (
                  <HStack key={s.title} align="start" gap="4" position="relative">
                    <Box position="absolute" left="-16" w="14" h="14" borderRadius="2xl" bg={i === 1 ? "accent.solid" : "bg.panel"} color={i === 1 ? "accent.contrast" : "accent.fg"} borderWidth={i === 1 ? "0" : "1px"} display="grid" placeItems="center">
                      <s.icon size={20} />
                    </Box>
                    <Stack gap="1" pt="2" pl="2">
                      <Text fontWeight="semibold" fontSize="lg">
                        {s.title}
                      </Text>
                      <Text color="fg.muted" textStyle="sm">
                        {s.text}
                      </Text>
                    </Stack>
                  </HStack>
                ))}
              </Stack>
            </Box>
          </Stack>
        </Container>
      </Box>

      {/* Bento: each protection, shown */}
      <Box as="section" id="proof" scrollMarginTop="16" py={{ base: "16", md: "28" }}>
        <Container maxW="6xl" px={{ base: "4", md: "8" }}>
          <Stack gap={{ base: "10", md: "14" }}>
            <SectionHead title="Proof, not promises." text="Every part of a deal leaves something you can point to: a watermark, a fingerprint, a timer, a receipt." />
            <Grid templateColumns={{ base: "1fr", md: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" }} gap="4" autoRows="minmax(0, auto)">
              <Tile
                colSpan={{ base: 1, md: 2 }}
                rowSpan={{ base: 1, lg: 2 }}
                title="Watermarked until you're paid"
                text="Your client sees a preview. Originals unlock only when the money is released. Hover the artwork to release it."
                tone="accent.subtle"
                art={
                  <Box w="full" maxW="md" aspectRatio="400 / 260" borderRadius="xl" boxShadow="0 30px 60px -30px rgba(30,27,75,0.55)" className="lk-float">
                    <WatermarkArt />
                  </Box>
                }
              />
              <Tile title="Share on WhatsApp" text="One link with the scope, price and deadline." tone="green.subtle" art={<ShareChat />} />
              <Tile
                rowSpan={{ base: 1, lg: 2 }}
                dark
                title="Locked by UPI"
                text="The client pays Lockd escrow, not you, and not a stranger."
                art={<UpiPhone />}
                artPad="8"
              />
              <Tile title="Fingerprinted quote" text="Accepting freezes the terms. Nobody can edit them later." art={<FingerprintDoc />} />
              <Tile colSpan={{ base: 1, md: 2 }} title="7 days of silence = paid" text="If the client goes quiet after delivery, the money releases to you anyway." tone="orange.subtle" art={<SevenDays />} />
              <Tile title="Invoice, done" text="Generated from the quote the moment you deliver." art={<InvoicePaper />} />
              <Tile title="Fair disputes" text="Either side can freeze it. A reviewer splits it fairly." tone="red.subtle" art={<DisputeSplit />} />
              <Tile
                colSpan={{ base: 1, md: 2, lg: 4 }}
                title="Recorded on-chain"
                text="Each step can be written to a smart contract, so the rules hold even against Lockd."
                tone="bg.subtle"
                art={
                  <Box w="full" maxW="3xl" overflowX="auto">
                    <Box minW="520px">
                      <ChainBlocks />
                    </Box>
                  </Box>
                }
              />
            </Grid>
          </Stack>
        </Container>
      </Box>

      {/* Two sides, one lock */}
      <Box as="section" py={{ base: "16", md: "24" }} bg="bg.subtle" borderYWidth="1px">
        <Container maxW="6xl" px={{ base: "4", md: "8" }}>
          <Stack gap={{ base: "10", md: "14" }}>
            <SectionHead title="Two sides. One lock." />
            <Grid templateColumns={{ base: "1fr", lg: "1fr auto 1fr" }} gap={{ base: "4", lg: "6" }} alignItems="stretch">
              <Stack borderWidth="1px" borderRadius="3xl" bg="bg.panel" overflow="hidden" gap="0">
                <Box bg="accent.subtle" px="8" pt="8">
                  <LaptopBoard />
                </Box>
                <Stack gap="2" p="8">
                  <Text textStyle="sm" fontWeight="semibold" color="accent.fg">
                    For you, the freelancer
                  </Text>
                  <Text fontSize="2xl" fontWeight="semibold" letterSpacing="-0.02em">
                    Start work on money that already exists.
                  </Text>
                  <Text color="fg.muted">Every job, quote and invoice in one dashboard, with the locked total always on top.</Text>
                </Stack>
              </Stack>
              <Flex align="center" justify="center" aria-hidden>
                <Box w="16" h="16" borderRadius="full" bg="accent.solid" color="accent.contrast" display="grid" placeItems="center" boxShadow="lg" className="lk-pulse">
                  <Lock size={26} />
                </Box>
              </Flex>
              <Stack borderWidth="1px" borderRadius="3xl" bg="bg.panel" overflow="hidden" gap="0">
                <Box bg="green.subtle" px="8" pt="8">
                  <ClientPhone />
                </Box>
                <Stack gap="2" p="8">
                  <Text textStyle="sm" fontWeight="semibold" color="green.fg">
                    For your client
                  </Text>
                  <Text fontSize="2xl" fontWeight="semibold" letterSpacing="-0.02em">
                    Pay safely, without an account.
                  </Text>
                  <Text color="fg.muted">Open the link, accept, pay by UPI. The money is held, not sent, until they approve.</Text>
                </Stack>
              </Stack>
            </Grid>
          </Stack>
        </Container>
      </Box>

      {/* Pricing as a receipt */}
      <Box as="section" id="pricing" scrollMarginTop="16" py={{ base: "16", md: "28" }}>
        <Container maxW="6xl" px={{ base: "4", md: "8" }}>
          <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={{ base: "10", md: "16" }} alignItems="center">
            <Stack gap="5">
              <SectionHead title="One fee. Only when you're paid." text="Lockd takes 1.5% of the money released to you. Nothing when a quote is declined, nothing per month." />
              <Box>
                <Button asChild colorPalette="accent" variant="solid" size="lg">
                  <NextLink href={primary.href}>
                    {primary.label} <ArrowRight size={16} />
                  </NextLink>
                </Button>
              </Box>
            </Stack>
            <Box
              mx="auto"
              w="full"
              maxW="sm"
              bg="bg.panel"
              borderWidth="1px"
              borderBottomWidth="0"
              borderTopRadius="2xl"
              px="8"
              pt="8"
              pb="10"
              transform={{ md: "rotate(-1.5deg)" }}
              boxShadow="0 30px 60px -30px rgba(30,27,75,0.35)"
              css={{
                maskImage: "conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) bottom / 20px 51% repeat-x, linear-gradient(#000 0 0) top / 100% calc(100% - 9px) no-repeat",
              }}
              fontFamily="mono"
              textStyle="sm"
            >
              <Text textAlign="center" fontWeight="bold" letterSpacing="0.2em" mb="1" fontFamily="body">
                LOCKD
              </Text>
              <Text textAlign="center" color="fg.subtle" textStyle="xs" mb="6">
                Example: logo design job
              </Text>
              {[
                ["Client locks", "₹20,000"],
                ["Held in escrow", "7 days max"],
                ["Lockd fee (1.5%)", "− ₹300"],
              ].map(([k, v]) => (
                <Flex key={k} justify="space-between" py="2" borderBottomWidth="1px" borderStyle="dashed">
                  <Text color="fg.muted">{k}</Text>
                  <Text className="tabular">{v}</Text>
                </Flex>
              ))}
              <Flex justify="space-between" pt="4" fontWeight="bold" fontSize="lg">
                <Text>You receive</Text>
                <Text className="tabular" color="accent.fg">
                  ₹19,700
                </Text>
              </Flex>
              <Text textAlign="center" color="fg.subtle" textStyle="xs" mt="6">
                No subscription · no setup fee · no card
              </Text>
            </Box>
          </Grid>
        </Container>
      </Box>

      {/* Closing band */}
      <Box as="section" px={{ base: "4", md: "8" }} pb={{ base: "10", md: "16" }}>
        <Box maxW="6xl" mx="auto" bg="#0f0e1a" color="white" borderRadius="3xl" px={{ base: "6", md: "14" }} py={{ base: "12", md: "16" }} position="relative" overflow="hidden">
          <Box position="absolute" right={{ base: "-20", md: "-6" }} top="-10" opacity="0.9" aria-hidden w={{ base: "200px", md: "300px" }}>
            <svg viewBox="0 0 300 300" width="100%">
              <path d="M 70 300 V 150 a 80 80 0 0 1 160 0 V 300" fill="none" stroke="var(--chakra-colors-accent-solid)" strokeWidth="34" />
            </svg>
          </Box>
          <Stack gap="5" position="relative" maxW="xl">
            <Heading as="h2" color="white" fontSize={{ base: "3xl", md: "5xl" }} lineHeight="1.05" letterSpacing="-0.035em" fontWeight="semibold">
              Send your next quote with the money already locked.
            </Heading>
            <Box>
              <Button asChild size="lg" bg="white" color="#0f0e1a" _hover={{ bg: "whiteAlpha.900" }}>
                <NextLink href={primary.href}>
                  {primary.label} <ArrowRight size={16} />
                </NextLink>
              </Button>
            </Box>
          </Stack>
        </Box>
      </Box>

      <Box as="footer" py="10" borderTopWidth="1px">
        <Container maxW="6xl" px={{ base: "4", md: "8" }}>
          <Flex justify="space-between" align="center" gap="4" wrap="wrap">
            <Logo />
            <Text textStyle="sm" color="fg.subtle">
              Prototype · UPI payments are simulated · examples on this page are illustrative · © 2026 Lockd
            </Text>
          </Flex>
        </Container>
      </Box>
    </Box>
  );
}
