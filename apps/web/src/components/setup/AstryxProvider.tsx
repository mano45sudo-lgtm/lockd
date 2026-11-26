"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useState } from "react";
import { Theme } from "@astryxdesign/core/theme";
import { LinkProvider } from "@astryxdesign/core/Link";
import { neutralTheme } from "@astryxdesign/theme-neutral/built";

type Mode = "light" | "dark";
const ModeContext = createContext<{ mode: Mode; toggle: () => void }>({ mode: "light", toggle: () => {} });
export const useColorMode = () => useContext(ModeContext);

const KEY = "lockd-color-mode";

/** Astryx theme (neutral), Next.js links for every Astryx link and button, and a light/dark switch remembered per browser. */
export function AstryxProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<Mode>("light");
  useEffect(() => {
    try {
      if (localStorage.getItem(KEY) === "dark") setMode("dark");
    } catch {}
  }, []);
  const toggle = () =>
    setMode((m) => {
      const next = m === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(KEY, next);
      } catch {}
      return next;
    });

  return (
    <ModeContext.Provider value={{ mode, toggle }}>
      <Theme theme={neutralTheme} mode={mode}>
        <LinkProvider component={Link}>{children}</LinkProvider>
      </Theme>
    </ModeContext.Provider>
  );
}
