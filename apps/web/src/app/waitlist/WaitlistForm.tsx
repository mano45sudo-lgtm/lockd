"use client";

import { useActionState, useEffect, useState } from "react";
import { Box, Button, Flex, Input, Stack, Text } from "@chakra-ui/react";
import { ArrowRight } from "lucide-react";
import { joinWaitlist, type WaitlistState } from "./actions";
import { ROLES, WORK } from "./options";
import { CrayonWord, LockDoodle } from "@/components/landing/Marker";

const INK = "#1a1a1f";
const INDIGO = "#4f46e5";
const LILAC = "#efedff";

const inputStyle = {
  bg: "white",
  borderColor: "#dcdae8",
  borderRadius: "12px",
  h: "12",
  fontSize: "md",
  color: INK,
  _placeholder: { color: "#9a98ab" },
  _focusVisible: { borderColor: INDIGO, boxShadow: `0 0 0 3px ${LILAC}`, outline: "none" },
} as const;

/** A pill that behaves like a radio or a checkbox. */
function Pill({ type, name, value, checked, onChange }: { type: "radio" | "checkbox"; name: string; value: string; checked: boolean; onChange: () => void }) {
  return (
    <Box as="label" cursor="pointer" position="relative">
      <input type={type} name={name} value={value} checked={checked} onChange={onChange} style={{ position: "absolute", opacity: 0, pointerEvents: "none" }} />
      <Box
        px="3.5"
        py="1.5"
        borderRadius="full"
        borderWidth="1.5px"
        borderColor={checked ? INDIGO : "#dcdae8"}
        bg={checked ? LILAC : "white"}
        color={checked ? INDIGO : "#4a4858"}
        fontSize="sm"
        fontWeight="medium"
        transition="all 0.15s"
        _hover={{ borderColor: INDIGO }}
        css={{ "input:focus-visible + &": { boxShadow: `0 0 0 3px ${LILAC}`, borderColor: INDIGO } }}
      >
        {value}
      </Box>
    </Box>
  );
}

function FieldError({ msg }: { msg?: string }) {
  return msg ? (
    <Text fontSize="sm" color="#c2185b" mt="1.5">
      {msg}
    </Text>
  ) : null;
}

export function WaitlistForm({ utm }: { utm: { source: string; medium: string; campaign: string } }) {
  const [state, action, pending] = useActionState<WaitlistState, FormData>(joinWaitlist, { status: "idle" });
  const [role, setRole] = useState("");
  const [work, setWork] = useState<string[]>([]);
  const [openedAt, setOpenedAt] = useState(0);
  const [ref, setRef] = useState("");

  useEffect(() => {
    setOpenedAt(Date.now());
    setRef(document.referrer);
  }, []);

  if (state.status === "done") {
    return (
      <Stack gap="4" py="2" role="status" aria-live="polite">
        <LockDoodle size={64} />
        <Text fontSize={{ base: "1.6rem", md: "2rem" }} fontWeight="600" letterSpacing="-0.03em" lineHeight="1.2">
          {state.already ? "You're already on the list" : "You're on the list"}, <CrayonWord ink="indigo" seed={9}>{state.name}</CrayonWord>!
        </Text>
        <Text fontSize="lg" color={INK} opacity={0.7}>
          {state.position ? `You're #${state.position} in line. ` : ""}
          We&apos;ll message you the moment Lockd opens. No spam, promise.
        </Text>
      </Stack>
    );
  }

  const err = state.status === "error" ? state : null;
  const showWork = role === "Freelancer" || role === "Agency / studio";

  return (
    <form action={action} noValidate>
      <Stack gap="5" maxW="560px">
        {/* Hidden context: when the form opened, where the visitor came from, campaign tags, and a spam trap. */}
        <input type="hidden" name="t" value={openedAt} />
        <input type="hidden" name="ref" value={ref} />
        <input type="hidden" name="utm_source" value={utm.source} />
        <input type="hidden" name="utm_medium" value={utm.medium} />
        <input type="hidden" name="utm_campaign" value={utm.campaign} />
        <Box position="absolute" left="-9999px" aria-hidden>
          <label>
            Company <input name="company" tabIndex={-1} autoComplete="off" />
          </label>
        </Box>

        <Stack gap="3">
        <Flex gap="3" direction={{ base: "column", sm: "row" }}>
          <Box flex="1">
            <Input name="name" placeholder="Your name" autoComplete="name" aria-label="Your name" aria-invalid={!!err?.fields?.name} {...inputStyle} />
            <FieldError msg={err?.fields?.name} />
          </Box>
          <Box flex="1.3">
            <Input name="email" type="email" placeholder="Email" autoComplete="email" aria-label="Email" aria-invalid={!!err?.fields?.email} {...inputStyle} />
            <FieldError msg={err?.fields?.email} />
          </Box>
        </Flex>

        <Box>
          <Input name="whatsapp" type="tel" inputMode="tel" placeholder="WhatsApp number (optional)" autoComplete="tel" aria-label="WhatsApp number, optional" {...inputStyle} />
          <FieldError msg={err?.fields?.whatsapp} />
        </Box>
        </Stack>

        <Box role="radiogroup" aria-label="I am a">
          <Text fontSize="sm" fontWeight="medium" color={INK} opacity={0.7} mb="2.5">
            I am a
          </Text>
          <Flex gap="2" wrap="wrap">
            {ROLES.map((r) => (
              <Pill key={r} type="radio" name="role" value={r} checked={role === r} onChange={() => setRole(r)} />
            ))}
          </Flex>
          <FieldError msg={err?.fields?.role} />
        </Box>

        {showWork && (
          <Box role="group" aria-label="What kind of work do you do?">
            <Text fontSize="sm" fontWeight="medium" color={INK} opacity={0.7} mb="2.5">
              What kind of work? <Text as="span" opacity={0.7}>(pick any)</Text>
            </Text>
            <Flex gap="2" wrap="wrap">
              {WORK.map((w) => (
                <Pill
                  key={w}
                  type="checkbox"
                  name="work"
                  value={w}
                  checked={work.includes(w)}
                  onChange={() => setWork((cur) => (cur.includes(w) ? cur.filter((x) => x !== w) : [...cur, w]))}
                />
              ))}
            </Flex>
          </Box>
        )}

        {err && !err.fields && (
          <Text fontSize="sm" color="#c2185b" role="alert">
            {err.message}
          </Text>
        )}

        <Flex align="center" gap="4" wrap="wrap" pt="1">
          <Button type="submit" colorPalette="accent" variant="solid" size="lg" borderRadius="full" px="6" loading={pending} loadingText="Saving your spot…">
            Join the waitlist <ArrowRight size={16} />
          </Button>
          <Text textStyle="sm" color={INK} opacity={0.5}>
            Free to join · 1.5% only when you get paid
          </Text>
        </Flex>
      </Stack>
    </form>
  );
}
