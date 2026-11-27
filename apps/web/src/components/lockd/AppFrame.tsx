"use client";

import { usePathname, useRouter } from "next/navigation";
import { useClerk } from "@clerk/nextjs";
import { AppShell } from "@astryxdesign/core/AppShell";
import { SideNav, SideNavHeading, SideNavItem, SideNavSection } from "@astryxdesign/core/SideNav";
import { DropdownMenu } from "@astryxdesign/core/DropdownMenu";
import { Avatar } from "@astryxdesign/core/Avatar";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Text } from "@astryxdesign/core/Text";
import { Briefcase, ChevronsUpDown, FilePlus2, Gavel, LogOut, Moon, PlayCircle, Sun } from "lucide-react";
import { signOutAction } from "@/app/actions";
import { useColorMode } from "@/components/setup/AstryxProvider";
import { PushToggle } from "@/components/PushToggle";
import { Logo } from "./Logo";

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
  const path = usePathname();
  const { mode, toggle } = useColorMode();
  const clerk = useClerk();
  const router = useRouter();
  // Ends a demo session (if any) and the Clerk session, then goes back to the landing page.
  const signOut = async () => {
    await signOutAction();
    if (clerk.user) await clerk.signOut({ redirectUrl: "/" });
    else router.push("/");
  };

  const account = (
    <DropdownMenu
      placement="above"
      menuWidth={240}
      renderTrigger={(props) => (
        <button {...props} type="button" style={{ all: "unset", cursor: "pointer", width: "100%", borderRadius: "var(--radius-element)" }}>
          <HStack gap={2} vAlign="center" hAlign="between" padding={2}>
            <HStack gap={2} vAlign="center">
              <Avatar name={user.name} size="sm" />
              <VStack gap={0}>
                <Text weight="medium" maxLines={1}>
                  {user.name}
                </Text>
                <Text type="supporting" color="secondary" maxLines={1}>
                  {user.email}
                </Text>
              </VStack>
            </HStack>
            <ChevronsUpDown size={14} aria-hidden color="var(--color-text-secondary)" />
          </HStack>
        </button>
      )}
      items={[
        { label: mode === "dark" ? "Light mode" : "Dark mode", icon: mode === "dark" ? <Sun size={14} /> : <Moon size={14} />, onClick: toggle },
        { type: "divider" },
        { label: "Sign out", icon: <LogOut size={14} />, onClick: signOut },
      ]}
    />
  );

  return (
    <AppShell
      variant="wash"
      sideNav={
        <SideNav
          header={<SideNavHeading heading="Lockd" headingHref="/app" icon={<Logo mark />} />}
          footer={
            <VStack gap={2}>
              {pushKey && <PushToggle publicKey={pushKey} role="freelancer" label="Turn on notifications" />}
              {account}
            </VStack>
          }
        >
          <SideNavSection title="Work" isHeaderHidden>
            <SideNavItem label="Jobs" href="/app" icon={<Briefcase size={16} />} isSelected={path === "/app" || path.startsWith("/jobs")} />
            <SideNavItem label="New quote" href="/quotes/new" icon={<FilePlus2 size={16} />} isSelected={path.startsWith("/quotes")} />
          </SideNavSection>
          {reviewer && (
            <SideNavSection title="Lockd staff">
              <SideNavItem label="Disputes" href="/review" icon={<Gavel size={16} />} isSelected={path.startsWith("/review")} />
            </SideNavSection>
          )}
          {demo && (
            <SideNavSection title="Pitch">
              <SideNavItem label="Demo controls" href="/demo" icon={<PlayCircle size={16} />} isSelected={path === "/demo"} />
            </SideNavSection>
          )}
        </SideNav>
      }
    >
      {children}
    </AppShell>
  );
}
