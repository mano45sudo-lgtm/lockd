import { Box, Flex, Stack, Text } from "@chakra-ui/react";
import { CalendarIcon, CoinDoodle, CrayonWord, LinkIcon, PhoneIcon, QrIcon, HeartDoodle, LockDoodle, MarkerDefs, PlaneDoodle, SparkleDoodle, SunDoodle, Underline } from "@/components/landing/Marker";
import { crayon, land } from "@/components/landing/fonts";
import "@/components/landing/landing.css";
import { WaitlistForm } from "./waitlist/WaitlistForm";

export const metadata = { title: { absolute: "Lockd · Join the waitlist" } };

const INK = "#1a1a1f";
const FONT = "var(--font-land), system-ui, sans-serif";

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v ?? "").slice(0, 80);

// The public site on main is the waitlist. The product lives on the `product` branch.
export default async function WaitlistPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const utm = { source: one(sp.utm_source), medium: one(sp.utm_medium), campaign: one(sp.utm_campaign) };
  return (
    <Box
      className={`chakra-theme light ${land.variable} ${crayon.variable}`}
      bg="white"
      color={INK}
      minH="100dvh"
      position="relative"
      overflow="hidden"
      display="flex"
      flexDirection="column"
      fontFamily={FONT}
      css={{ "& button, & a": { fontFamily: FONT } }}
    >
      <MarkerDefs />

      {/* Crayon doodles up top */}
      <Box position="absolute" top={{ base: "4", md: "8" }} right={{ base: "-4", md: "16" }} aria-hidden transform="rotate(10deg)">
        <SunDoodle width={110} />
      </Box>
      <Box position="absolute" top={{ base: "10", md: "16" }} left={{ base: "auto", md: "20" }} right={{ base: "32", md: "auto" }} aria-hidden hideBelow="md">
        <SparkleDoodle width={44} ink="teal" />
      </Box>

      <Flex flex="1" px={{ base: "5", md: "10" }} pt={{ base: "24", md: "28" }} pb={{ base: "40", md: "44" }}>
        <Stack gap={{ base: "7", md: "8" }} maxW="720px" mx={{ base: "0", lg: "auto" }} w="full" className="lk-rise">
          <LockDoodle size={84} />
          <Text as="h1" fontSize={{ base: "2rem", md: "2.75rem" }} lineHeight="1.15" letterSpacing="-0.03em" fontWeight="600" textWrap="pretty">
            Lockd holds <CrayonWord ink="indigo" seed={1}>your client&apos;s money</CrayonWord> until the work is done, so you never have to chase a{" "}
            <Box as="span" position="relative" display="inline-block" whiteSpace="nowrap">
              payment
              <Box position="absolute" left="-1" right="-1" bottom="-1.5" aria-hidden>
                <Underline />
              </Box>
            </Box>{" "}
            again.
          </Text>
          <Text fontSize={{ base: "lg", md: "1.3rem" }} lineHeight="1.65" color={INK} opacity={0.72} letterSpacing="-0.01em">
            Send a <span style={{ whiteSpace: "nowrap" }}><LinkIcon /><CrayonWord ink="teal" seed={2}>quote link</CrayonWord></span> on WhatsApp. Your client locks the payment by <span style={{ whiteSpace: "nowrap" }}><PhoneIcon /><QrIcon /><CrayonWord ink="indigo" seed={3}>UPI</CrayonWord></span> before you start. You deliver, they approve, and it&apos;s yours, with the invoice already made. If they go quiet, it&apos;s released to you after <span style={{ whiteSpace: "nowrap" }}><CalendarIcon /><CrayonWord ink="pink" seed={4}>7 days</CrayonWord></span> anyway.
          </Text>
          <Text textStyle="sm" color={INK} opacity={0.5} mt={{ base: "-4", md: "-5" }}>
            Free to join · 1.5% only when you get paid
          </Text>
          <Stack gap="4" pt="2">
            <Text fontSize={{ base: "lg", md: "xl" }} fontWeight="600" letterSpacing="-0.02em">
              Lockd opens soon. Get early access.
            </Text>
            <WaitlistForm utm={utm} />
          </Stack>
        </Stack>
      </Flex>

      {/* A few doodles along the bottom edge */}
      <Box position="absolute" left={{ base: "4", md: "10" }} bottom={{ base: "8", md: "10" }} aria-hidden transform="rotate(-4deg)">
        <PlaneDoodle width={150} />
      </Box>
      <Box position="absolute" left="50%" bottom={{ base: "10", md: "12" }} transform="translateX(-50%) rotate(8deg)" aria-hidden hideBelow="md">
        <CoinDoodle width={70} />
      </Box>
      <Box position="absolute" right={{ base: "5", md: "12" }} bottom={{ base: "9", md: "11" }} aria-hidden transform="rotate(6deg)">
        <HeartDoodle width={84} />
      </Box>
    </Box>
  );
}
