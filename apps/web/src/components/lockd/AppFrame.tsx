"use client";

import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { Avatar, Box, Button, HStack, Menu, Portal, Stack, Text } from "@chakra-ui/react";
import { Briefcase, ChevronsUpDown, FilePlus2, Gavel, LogOut, Menu as MenuIcon, Moon, PlayCircle, Sun } from "lucide-react";
import { AppShell } from "@/components/ui/app-shell";
import { Sidebar } from "@/components/ui/sidebar";
import { useColorMode } from "@/components/setup/color-mode/color-mode";
import { signOutAction } from "@/app/actions";
import { Logo } from "./Logo";
import { PushToggle } from "@/components/PushToggle";

type NavItem = { href: string; label: string; icon: React.ElementType; match: (p: string) => boolean };

export function AppFrame({
  user,
  reviewer,
  demo,
  pushKey,
  children,
}: {
  user: { name: string; email: string };
  reviewer: boolean;
  demo: boolean;
  pushKey: string | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { colorMode, toggleColorMode } = useColorMode();

  const work: NavItem[] = [
    { href: "/app", label: "Jobs", icon: Briefcase, match: (p) => p === "/app" || p.startsWith("/jobs") },
    { href: "/quotes/new", label: "New quote", icon: FilePlus2, match: (p) => p.startsWith("/quotes") },
  ];
  const staff: NavItem[] = reviewer ? [{ href: "/review", label: "Disputes", icon: Gavel, match: (p) => p.startsWith("/review") }] : [];

  const navGroup = (title: string | null, items: NavItem[]) =>
    items.length > 0 && (
      <Sidebar.Group>
        {title && (
          <Sidebar.GroupHeader>
            <Sidebar.GroupTitle>{title}</Sidebar.GroupTitle>
          </Sidebar.GroupHeader>
        )}
        <Sidebar.GroupContent>
          {items.map((item) => (
            <Sidebar.NavItem key={item.href}>
              <Sidebar.NavButton asChild active={item.match(pathname)}>
                <NextLink href={item.href}>
                  <item.icon size={16} aria-hidden />
                  {item.label}
                </NextLink>
              </Sidebar.NavButton>
            </Sidebar.NavItem>
          ))}
        </Sidebar.GroupContent>
      </Sidebar.Group>
    );

  const sidebar = (
    <Sidebar.Root width="240px" borderRightWidth="1px" position={{ md: "sticky" }} top={{ md: "0" }} h={{ md: "100dvh" }} alignSelf={{ md: "start" }}>
      <Sidebar.Header px="4" pt="4" pb="2">
        <NextLink href="/app" aria-label="Lockd home">
          <Logo />
        </NextLink>
      </Sidebar.Header>
      <Sidebar.Body gap="5">
        {navGroup(null, work)}
        {navGroup("Lockd staff", staff)}
        {demo && navGroup("Pitch", [{ href: "/demo", label: "Demo controls", icon: PlayCircle, match: (p) => p === "/demo" }])}
      </Sidebar.Body>
      <Sidebar.Footer p="3" flexDirection="column" alignItems="stretch" gap="2">
        {pushKey && (
          <Box px="2">
            <PushToggle publicKey={pushKey} role="freelancer" label="Turn on notifications" />
          </Box>
        )}
        <Menu.Root positioning={{ placement: "top-start" }}>
          <Menu.Trigger asChild>
            <Button variant="ghost" justifyContent="space-between" h="auto" py="2" px="2" w="full">
              <HStack gap="2.5" minW="0">
                <Avatar.Root size="xs" colorPalette="accent">
                  <Avatar.Fallback name={user.name} />
                </Avatar.Root>
                <Stack gap="0" minW="0" textAlign="start">
                  <Text textStyle="sm" fontWeight="medium" truncate>
                    {user.name}
                  </Text>
                  <Text textStyle="xs" color="fg.muted" truncate>
                    {user.email}
                  </Text>
                </Stack>
              </HStack>
              <ChevronsUpDown size={14} aria-hidden />
            </Button>
          </Menu.Trigger>
          <Portal>
            <Menu.Positioner>
              <Menu.Content minW="220px">
                <Menu.Item value="theme" onClick={toggleColorMode}>
                  {colorMode === "dark" ? <Sun size={14} /> : <Moon size={14} />}
                  {colorMode === "dark" ? "Light mode" : "Dark mode"}
                </Menu.Item>
                <Menu.Separator />
                <Menu.Item value="signout" onClick={() => signOutAction()}>
                  <LogOut size={14} />
                  Sign out
                </Menu.Item>
              </Menu.Content>
            </Menu.Positioner>
          </Portal>
        </Menu.Root>
      </Sidebar.Footer>
    </Sidebar.Root>
  );

  return (
    <Sidebar.Provider>
      <AppShell
        sidebar={sidebar}
        header={
          <HStack hideFrom="md" px="4" h="14" borderBottomWidth="1px" justify="space-between" bg="bg.panel">
            <Sidebar.Trigger asChild>
              <Button variant="ghost" size="sm" aria-label="Open menu" px="2">
                <MenuIcon size={18} />
              </Button>
            </Sidebar.Trigger>
            <NextLink href="/app" aria-label="Lockd home">
              <Logo />
            </NextLink>
            <Box w="9" />
          </HStack>
        }
      >
        <Sidebar.Backdrop />
        <Box as="main" minH="100dvh" bg="bg">
          {children}
        </Box>
      </AppShell>
    </Sidebar.Provider>
  );
}
