import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SoroVest",
  description: "Token vesting and grants for Soroban",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <main className="mx-auto max-w-3xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
