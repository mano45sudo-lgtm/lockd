import { redirect } from "next/navigation";
import { Card } from "@astryxdesign/core/Card";
import { Center } from "@astryxdesign/core/Center";
import { VStack } from "@astryxdesign/core/Layout";
import { Link } from "@astryxdesign/core/Link";
import { Heading, Text } from "@astryxdesign/core/Text";
import { currentFreelancer } from "@/lib/session";
import { Logo } from "@/components/lockd/Logo";
import { SignInForm } from "./SignInForm";

export const metadata = { title: "Sign in" };

export default async function SignInPage() {
  if (await currentFreelancer()) redirect("/app");
  return (
    <Center axis="both" padding={6} style={{ minHeight: "100dvh", backgroundColor: "var(--color-background-body)" }}>
      <VStack gap={6} hAlign="center" style={{ width: "100%", maxWidth: 400 }}>
        <Link href="/" aria-label="Lockd home">
          <Logo size="lg" />
        </Link>
        <Card padding={8} width="100%">
          <VStack gap={6}>
            <VStack gap={1}>
              <Heading level={2} accessibilityLevel={1}>
                Sign in to Lockd
              </Heading>
              <Text color="secondary">Start work only on money that&apos;s already locked.</Text>
            </VStack>
            <SignInForm />
          </VStack>
        </Card>
        <Text type="supporting" color="secondary" justify="center">
          New here? The same steps create your account. <Link href="/">Back to home</Link>
        </Text>
      </VStack>
    </Center>
  );
}
