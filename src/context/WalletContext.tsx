"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { connectFreighter, signWithFreighter } from "@/lib/freighter";

export type WalletStatus = "disconnected" | "connecting" | "connected" | "error";

export interface WalletContextValue {
  address: string | null;
  status: WalletStatus;
  error: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
  /** Matches `@sorovest/sdk`'s `SignTransaction` type, for passing straight into client calls. */
  signTransaction: (xdrBase64: string) => Promise<string>;
}

const WalletContext = createContext<WalletContextValue | null>(null);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [status, setStatus] = useState<WalletStatus>("disconnected");
  const [error, setError] = useState<string | null>(null);

  const connect = useCallback(async () => {
    setStatus("connecting");
    setError(null);
    try {
      const publicKey = await connectFreighter();
      setAddress(publicKey);
      setStatus("connected");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Failed to connect wallet");
    }
  }, []);

  const disconnect = useCallback(() => {
    setAddress(null);
    setStatus("disconnected");
    setError(null);
  }, []);

  const value: WalletContextValue = {
    address,
    status,
    error,
    connect,
    disconnect,
    signTransaction: signWithFreighter,
  };

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

/** Access shared wallet connection state. Must be used within `<WalletProvider>`. */
export function useWalletContext(): WalletContextValue {
  const ctx = useContext(WalletContext);
  if (!ctx) {
    throw new Error("useWalletContext must be used within a WalletProvider");
  }
  return ctx;
}
