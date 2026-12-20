
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ops Queue",
  description: "Request triage and assignment dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
