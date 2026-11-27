import { SignIn } from "@clerk/nextjs";
import { Center } from "@astryxdesign/core/Center";
import { VStack } from "@astryxdesign/core/Layout";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { Logo } from "@/components/lockd/Logo";

export const metadata = { title: "Sign in" };

// Clerk handles both sign-in and sign-up here (email with a one-time code).
export default function SignInPage() {
  return (
    <Center axis="both" padding={6} style={{ minHeight: "100dvh", backgroundColor: "var(--color-background-body)" }}>
      <VStack gap={6} hAlign="center">
        <Link href="/" aria-label="Lockd home">
          <Logo size="lg" />
        </Link>
        <SignIn path="/signin" withSignUp fallbackRedirectUrl="/app" signUpFallbackRedirectUrl="/app" />
        <Text type="supporting" color="secondary">
          <Link href="/">Back to home</Link>
        </Text>
      </VStack>
    </Center>
  );
}
