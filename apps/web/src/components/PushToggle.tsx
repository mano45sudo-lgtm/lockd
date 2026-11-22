"use client";

import { useEffect, useState } from "react";
import { Button, HStack, Text } from "@chakra-ui/react";
import { Bell, BellOff, BellRing } from "lucide-react";

type State = "loading" | "unsupported" | "denied" | "off" | "on" | "working";

function keyToBytes(base64: string) {
  const pad = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

async function registration() {
  return (await navigator.serviceWorker.getRegistration()) ?? (await navigator.serviceWorker.register("/sw.js"));
}

/** "Notify me" switch. Freelancers: all their jobs. Clients: this one quote link. */
export function PushToggle({ publicKey, role, slug, label }: { publicKey: string; role: "freelancer" | "client"; slug?: string; label: string }) {
  const [state, setState] = useState<State>("loading");

  useEffect(() => {
    (async () => {
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return setState("unsupported");
      if (Notification.permission === "denied") return setState("denied");
      const reg = await navigator.serviceWorker.getRegistration();
      const sub = await reg?.pushManager.getSubscription();
      setState(sub ? "on" : "off");
    })().catch(() => setState("unsupported"));
  }, []);

  async function turnOn() {
    setState("working");
    try {
      if ((await Notification.requestPermission()) !== "granted") return setState("denied");
      const reg = await registration();
      await navigator.serviceWorker.ready;
      const sub =
        (await reg.pushManager.getSubscription()) ??
        (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyToBytes(publicKey) }));
      const res = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ subscription: sub.toJSON(), role, slug }),
      });
      setState(res.ok ? "on" : "off");
    } catch {
      setState("off");
    }
  }

  if (state === "loading" || state === "unsupported") return null;
  if (state === "on")
    return (
      <HStack gap="1.5" color="fg.muted" textStyle="xs">
        <BellRing size={13} aria-hidden />
        <Text>Notifications on for this device</Text>
      </HStack>
    );
  if (state === "denied")
    return (
      <HStack gap="1.5" color="fg.muted" textStyle="xs">
        <BellOff size={13} aria-hidden />
        <Text>Notifications are blocked in this browser</Text>
      </HStack>
    );
  return (
    <Button variant="ghost" size="xs" px="1.5" onClick={turnOn} loading={state === "working"} loadingText="Turning on…" color="fg.muted">
      <Bell size={13} /> {label}
    </Button>
  );
}
