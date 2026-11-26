import { Button } from "@astryxdesign/core/Button";
import { Center } from "@astryxdesign/core/Center";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <Center axis="both" padding={6} style={{ minHeight: "70dvh" }}>
      <EmptyState
        icon={<SearchX size={28} />}
        title="Page not found"
        description="This link doesn't exist, or it belongs to another account."
        actions={<Button label="Go to your jobs" variant="secondary" href="/app" />}
      />
    </Center>
  );
}
