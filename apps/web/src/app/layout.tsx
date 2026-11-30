import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { AstryxProvider } from "@/components/setup/AstryxProvider";
import { RegisterSW } from "@/components/RegisterSW";

export const metadata: Metadata = {
  title: { default: "Lockd — get paid for the work you find yourself", template: "%s · Lockd" },
  description: "Send a quote link. Your client locks the money by UPI before you start. Deliver, get approved, get paid, with the invoice done for you.",
  manifest: "/manifest.webmanifest",
  applicationName: "Lockd",
  appleWebApp: { capable: true, title: "Lockd", statusBarStyle: "default" },
  icons: {
    icon: [
      { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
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
    <html lang="en-IN" suppressHydrationWarning>
      <body>
        <ClerkProvider
          signInUrl="/signin"
          afterSignOutUrl="/"
          appearance={{ variables: { colorPrimary: "#4f46e5", fontFamily: "Figtree, system-ui, sans-serif", borderRadius: "0.5rem" } }}
        >
          <AstryxProvider>{children}</AstryxProvider>
        </ClerkProvider>
        <RegisterSW />
      </body>
    </html>
  );
}
