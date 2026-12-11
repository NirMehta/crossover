import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Crossover — See the cost cliff before you fall off it",
  description: "A structured thinking tool for Build vs Buy decisions. Model what your vendor relationship actually costs as you scale.",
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
