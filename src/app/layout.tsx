import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "FFArena — Nepal's Premier Free Fire Tournament Platform",
    template: "%s | FFArena",
  },
  description:
    "Join competitive Free Fire tournaments in Nepal. Register, compete, and win prizes on FFArena — the most trusted esports tournament booking platform.",
  keywords: ["Free Fire", "tournament", "Nepal", "esports", "FFArena", "gaming", "FF tournament"],
  manifest: "/manifest.json",
  openGraph: {
    type: "website",
    locale: "en_US",
    title: "FFArena — Nepal's Premier Free Fire Tournament Platform",
    description: "Join competitive Free Fire tournaments. Register and win big.",
    siteName: "FFArena",
  },
  other: {
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "black-translucent",
    "apple-mobile-web-app-title": "FFArena",
    "theme-color": "#10b981",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-gray-950 text-gray-100 antialiased">
        {children}
      </body>
    </html>
  );
}
