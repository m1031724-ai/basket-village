import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BasketVillage - バスケコミュニティSNS",
  description: "バスケットボール特化コミュニティSNS",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="antialiased bg-white min-h-screen">{children}</body>
    </html>
  );
}
