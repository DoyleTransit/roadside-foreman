import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Roadside Foreman",
  description: "Roadside-first diesel diagnostic guidance for owner operators and techs.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
