import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Provider } from "@/components/setup/provider/provider";
import { RegisterSW } from "@/components/RegisterSW";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Lockd — get paid for the work you find yourself", template: "%s · Lockd" },
  description: "Send a quote link. Your client locks the money by UPI before you start. Deliver, get approved, get paid, with the invoice done for you.",
  manifest: "/manifest.webmanifest",
  applicationName: "Lockd",
  appleWebApp: { capable: true, title: "Lockd", statusBarStyle: "default" },
  icons: {
    icon: [
      { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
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
        <RegisterSW />
      </body>
    </html>
  );
}
