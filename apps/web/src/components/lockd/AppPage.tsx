import { Box, HStack, Heading } from "@chakra-ui/react";
import { Page } from "@/components/ui/page";

/** Standard page frame inside the app shell: breadcrumb, header (title, description, actions) and a width-capped body. */
export function AppPage({
  title,
  description,
  actions,
  nav,
  titleAside,
  maxW = "1200px",
  children,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  nav?: React.ReactNode;
  titleAside?: React.ReactNode;
  maxW?: string;
  children: React.ReactNode;
}) {
  return (
    <Page.Root>
      <Box w="full" maxW={maxW} mx="auto" px={{ base: "4", md: "8" }}>
        <Box pt={{ base: "5", md: "7" }}>{nav}</Box>
        <Page.Header
          title={
            <HStack gap="3" wrap="wrap">
              <Heading as="h1" size={{ base: "xl", md: "2xl" }} letterSpacing="-0.025em" fontWeight="semibold">
                {title}
              </Heading>
              {titleAside}
            </HStack>
          }
          description={description}
          actions={actions}
          px="0"
          pt={nav ? "1" : "0"}
          pb="6"
          borderBottomWidth="0"
          css={{ "& > div": { alignItems: "flex-start", gap: "4", flexWrap: "wrap" } }}
        />
        <Page.Body px="0" pb="16">
          {children}
        </Page.Body>
      </Box>
    </Page.Root>
  );
}
