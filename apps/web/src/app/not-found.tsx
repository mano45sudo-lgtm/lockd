import NextLink from "next/link";
import { Button, Center, Stack } from "@chakra-ui/react";
import { SearchX } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";

export default function NotFound() {
  return (
    <Center minH="70dvh" px="4">
      <Stack align="center">
        <EmptyState icon={<SearchX />} title="Page not found" description="This page doesn&apos;t exist.">
          <Button asChild variant="outline" size="sm">
            <NextLink href="/">Back to Lockd</NextLink>
          </Button>
        </EmptyState>
      </Stack>
    </Center>
  );
}
