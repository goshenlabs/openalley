import type { Metadata } from "next";
import { SiteHeader } from "@openalley/ui/components/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: "OpenAlley Skill Market",
  description: "AI agent skills licensed onchain with Base and IPFS."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <SiteHeader />
        <main>{children}</main>
      </body>
    </html>
  );
}
