import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Inter } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"]
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"]
});

export const metadata: Metadata = {
  metadataBase: new URL("https://reports.trygc.com"),
  title: {
    default: "MJS Group × TryGC — Client Performance Intelligence",
    template: "%s · TryGC Client Intelligence",
  },
  description: "MJS Group × TryGC client performance intelligence reporting platform covering portfolio scale, campaign efficiency, creator contribution, and operational delivery.",
  keywords: ["TryGC", "MJS Group", "influencer marketing", "performance report", "hospitality", "creator economy"],
  applicationName: "TryGC Reporting Platform",
  icons: {
    icon: "/icon.svg",
  },
  openGraph: {
    title: "MJS Group × TryGC — Client Performance Intelligence",
    description: "77.9B verified views · 4,100 creators · 17 luxury hospitality brands. An immutable, verified digital performance presentation.",
    type: "website",
    images: ["/og.svg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "MJS Group × TryGC — Client Performance Intelligence",
    description: "77.9B verified views · 4,100 creators · 17 luxury hospitality brands.",
    images: ["/og.svg"],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAF7F9" },
    { media: "(prefers-color-scheme: dark)", color: "#13101B" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="light" className={`${plusJakartaSans.variable} ${inter.variable}`} suppressHydrationWarning>
      <body className="min-h-screen antialiased selection:bg-[#F9DCC5] selection:text-[#B84A05] dark:selection:bg-[#5C3A1F] dark:selection:text-[#F8A25C] transition-colors duration-200">
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
