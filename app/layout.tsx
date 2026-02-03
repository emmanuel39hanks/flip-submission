import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Flip — Turn Match Data Into Match Wins",
  description:
    "Generate opponent scouting reports from official esports match data in under 60 seconds. Professional multi-tenant opponent scouting platform for esports teams.",
  keywords: [
    "esports",
    "scouting",
    "valorant",
    "league of legends",
    "csgo",
    "analytics",
    "opponent analysis",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[var(--bg-dark)]`}
      >
        {children}
      </body>
    </html>
  );
}
