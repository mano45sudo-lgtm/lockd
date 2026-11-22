import NextLink from "next/link";
import { redirect } from "next/navigation";
import { Box, Center, Heading, Link, Stack, Text } from "@chakra-ui/react";
import { currentFreelancer } from "@/lib/session";
import { Logo } from "@/components/lockd/Logo";
import { SignInForm } from "./SignInForm";

export const metadata = { title: "Sign in" };

export default async function SignInPage() {
  if (await currentFreelancer()) redirect("/app");
  return (
    <Center minH="100dvh" bg="bg.subtle" px="4" py="10">
      <Stack gap="6" w="full" maxW="400px">
        <NextLink href="/" aria-label="Lockd home">
          <Logo size="lg" />
        </NextLink>
        <Box borderWidth="1px" borderRadius="xl" bg="bg.panel" p={{ base: "6", md: "8" }} boxShadow="xs">
          <Stack gap="6">
            <Stack gap="1">
              <Heading as="h1" size="lg" letterSpacing="-0.02em">
                Sign in to Lockd
              </Heading>
              <Text textStyle="sm" color="fg.muted">
                Start work only on money that&apos;s already locked.
              </Text>
            </Stack>
            <SignInForm />
          </Stack>
        </Box>
        <Text textStyle="xs" color="fg.subtle" textAlign="center">
          Prototype sign-in: no password. Any email creates a freelancer profile.{" "}
          <Link asChild color="fg.muted">
            <NextLink href="/">Back to home</NextLink>
          </Link>
        </Text>
      </Stack>
    </Center>
  );
}
