import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Provider } from "@/components/setup/provider/provider";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Lockd · Join the waitlist", template: "%s · Lockd" },
  description: "Escrow for freelancers in India: your client locks the payment by UPI before you start, and it’s released when the work is approved. Join the Lockd waitlist.",
  manifest: "/manifest.webmanifest",
  applicationName: "Lockd",
  appleWebApp: { capable: true, title: "Lockd", statusBarStyle: "default" },
  icons: { icon: [{ url: "/favicon.svg", type: "image/svg+xml" }], apple: "/favicon.svg" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0f" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <body>
        <Provider defaultTheme="light" enableSystem={false}>{children}</Provider>
      </body>
    </html>
  );
}
