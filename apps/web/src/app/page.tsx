import NextLink from "next/link";
import { Box, Button, Flex, HStack, Stack, Text } from "@chakra-ui/react";
import { ArrowRight, Clock, Eye, FileText, Lock, MessageCircle } from "lucide-react";
import { Logo } from "@/components/lockd/Logo";
import { FanFlower, HandLock, Sprig, Squiggle } from "@/components/landing/Doodles";
import "@/components/landing/landing.css";

export const metadata = { title: { absolute: "Lockd — get paid for the work you find yourself" } };

// Where the main button goes. Switch to the waitlist when it exists.
const CTA = { href: "/app", label: "Enter dashboard" };

/** An inline pill inside the paragraph, like a tag with an icon. */
function Chip({ icon, bg, fg, children }: { icon: React.ReactNode; bg: string; fg: string; children: React.ReactNode }) {
  return (
    <Box
      as="span"
      display="inline-flex"
      alignItems="center"
      gap="1.5"
      bg={bg}
      color={fg}
      borderRadius="10px"
      px="2.5"
      py="0.5"
      mx="1"
      fontSize="0.82em"
      fontWeight="medium"
      lineHeight="1.6"
      verticalAlign="0.08em"
      whiteSpace="nowrap"
    >
      {icon}
      {children}
    </Box>
  );
}

export default function LandingPage() {
  return (
    <Box className="chakra-theme light" bg="white" color="#16151f" minH="100dvh" position="relative" overflow="hidden" display="flex" flexDirection="column">
      {/* Top bar */}
      <Flex as="header" justify="space-between" align="center" px={{ base: "5", md: "10" }} pt={{ base: "5", md: "7" }} position="relative" zIndex="1">
        <NextLink href="/" aria-label="Lockd home">
          <Logo />
        </NextLink>
        <Button asChild colorPalette="accent" variant="solid" size="sm" borderRadius="full" px="4">
          <NextLink href={CTA.href}>{CTA.label}</NextLink>
        </Button>
      </Flex>

      {/* The one idea */}
      <Flex flex="1" align="center" px={{ base: "5", md: "10" }} pb={{ base: "40", md: "36" }} pt={{ base: "12", md: "8" }} position="relative" zIndex="1">
        <Stack gap={{ base: "6", md: "8" }} maxW="760px" mx={{ base: "0", lg: "auto" }} w="full" className="lk-rise">
          <HandLock size={52} />
          <Text as="h1" fontSize={{ base: "1.9rem", md: "2.6rem" }} lineHeight="1.15" letterSpacing="-0.035em" fontWeight="semibold" textWrap="balance">
            Lockd is escrow for freelancers who find their own clients, so you only start work on money that&apos;s already locked.
          </Text>
          <Text fontSize={{ base: "lg", md: "1.4rem" }} lineHeight={{ base: "1.8", md: "1.75" }} color="#16151f" opacity={0.82} letterSpacing="-0.01em">
            Send a
            <Chip icon={<MessageCircle size={14} />} bg="#dcfce7" fg="#166534">
              quote link
            </Chip>
            on WhatsApp. Your client
            <Chip icon={<Lock size={14} />} bg="#e0e7ff" fg="#3730a3">
              locks the money
            </Chip>
            by UPI before you begin. Deliver, and they see
            <Chip icon={<Eye size={14} />} bg="#ede9fe" fg="#5b21b6">
              watermarked previews
            </Chip>
            until they approve. Or after
            <Chip icon={<Clock size={14} />} bg="#ffedd5" fg="#9a3412">
              7 quiet days
            </Chip>
            it&apos;s yours anyway, with the
            <Chip icon={<FileText size={14} />} bg="#cffafe" fg="#155e75">
              invoice
            </Chip>
            already done.
          </Text>
          <HStack gap="4" wrap="wrap" pt="2">
            <Button asChild colorPalette="accent" variant="solid" size="lg" borderRadius="full" px="6">
              <NextLink href={CTA.href}>
                {CTA.label} <ArrowRight size={16} />
              </NextLink>
            </Button>
            <Text textStyle="sm" color="#16151f" opacity={0.55}>
              1.5% only when you get paid.
            </Text>
          </HStack>
        </Stack>
      </Flex>

      {/* Hand-drawn edges */}
      <Box position="absolute" left={{ base: "-6", md: "-2" }} bottom={{ base: "4", md: "6" }} className="lk-sway" aria-hidden>
        <Box display={{ base: "none", md: "block" }}>
          <FanFlower width={170} />
        </Box>
        <Box display={{ base: "block", md: "none" }}>
          <FanFlower width={110} />
        </Box>
      </Box>
      <Box position="absolute" left="50%" bottom={{ base: "8", md: "10" }} transform="translateX(-50%)" aria-hidden hideBelow="md">
        <Squiggle width={190} />
      </Box>
      <Box position="absolute" right={{ base: "-4", md: "4" }} bottom={{ base: "6", md: "8" }} className="lk-sway-r" aria-hidden>
        <Box display={{ base: "none", md: "block" }}>
          <Sprig width={260} flip />
        </Box>
        <Box display={{ base: "block", md: "none" }}>
          <Sprig width={170} flip />
        </Box>
      </Box>
      <Box position="absolute" right={{ base: "-10", md: "10" }} top={{ base: "24", md: "28" }} opacity={0.9} aria-hidden hideBelow="lg" transform="rotate(-20deg)">
        <Sprig width={150} />
      </Box>
    </Box>
  );
}
