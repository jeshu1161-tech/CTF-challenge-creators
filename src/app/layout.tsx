import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "XploitX 2.0 — CTF Challenge & Support Portal",
  description:
    "Internal challenge management and live doubt-clarification portal for XploitX 2.0 CTF creators across all 8 domains.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
