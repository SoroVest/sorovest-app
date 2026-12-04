"use client";

import Link from "next/link";
import { useWalletContext } from "@/context/WalletContext";

/** Shortens a Stellar public key for display, e.g. `GABC…WXYZ`. */
function shortenAddress(address: string): string {
  return `${address.slice(0, 4)}…${address.slice(-4)}`;
}

export function NavBar() {
  const { address, connect, disconnect, status } = useWalletContext();

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-lg font-semibold text-brand-600">
          SoroVest
        </Link>
        <nav className="flex items-center gap-4 text-sm font-medium">
          <Link href="/grantor">Grantor</Link>
          <Link href="/beneficiary">Beneficiary</Link>
          {address ? (
            <button
              onClick={disconnect}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm"
            >
              {shortenAddress(address)}
            </button>
          ) : (
            <button
              onClick={connect}
              disabled={status === "connecting"}
              className="rounded-md bg-brand-600 px-3 py-1.5 text-sm text-white disabled:opacity-50"
            >
              {status === "connecting" ? "Connecting…" : "Connect Wallet"}
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
