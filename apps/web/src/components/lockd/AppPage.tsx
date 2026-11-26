import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Heading, Text } from "@astryxdesign/core/Text";

/** Standard page frame inside the app shell: breadcrumb, header (title, description, actions) and a width-capped body. */
export function AppPage({
  title,
  description,
  actions,
  nav,
  titleAside,
  maxW = 1200,
  children,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  nav?: React.ReactNode;
  titleAside?: React.ReactNode;
  maxW?: number;
  children: React.ReactNode;
}) {
  return (
    <VStack
      as="main"
      gap={6}
      paddingInline={6}
      paddingBlockStart={8}
      paddingBlockEnd={10}
      style={{ width: "100%", maxWidth: maxW, marginInline: "auto" }}
    >
      <VStack gap={2}>
        {nav}
        <HStack hAlign="between" vAlign="start" gap={4} wrap="wrap">
          <VStack gap={1.5}>
            <HStack gap={3} vAlign="center" wrap="wrap">
              <Heading level={2} accessibilityLevel={1}>
                {title}
              </Heading>
              {titleAside}
            </HStack>
            {description &&
              (typeof description === "string" ? <Text color="secondary">{description}</Text> : description)}
          </VStack>
          {actions && (
            <HStack gap={2} vAlign="center">
              {actions}
            </HStack>
          )}
        </HStack>
      </VStack>
      {children}
    </VStack>
  );
}
