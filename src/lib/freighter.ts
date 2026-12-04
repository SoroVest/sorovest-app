/**
 * Freighter wallet helpers. Guarded with `typeof window` checks since
 * `@stellar/freighter-api` is browser-only and this module may be imported
 * from a Server Component's module graph (even if never called there).
 */

export const NETWORK_PASSPHRASE =
  process.env.NEXT_PUBLIC_STELLAR_NETWORK === "mainnet"
    ? "Public Global Stellar Network ; September 2015"
    : "Test SDF Network ; September 2015";

/** True if the Freighter browser extension is installed. */
export async function isFreighterInstalled(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  const { isConnected } = await import("@stellar/freighter-api");
  const result = await isConnected();
  return !result.error;
}

/** Prompts the user to connect Freighter and returns their public key. */
export async function connectFreighter(): Promise<string> {
  if (typeof window === "undefined") throw new Error("Browser only");
  const { requestAccess } = await import("@stellar/freighter-api");
  const result = await requestAccess();
  if (result.error) throw new Error(result.error);
  return result.address;
}

/** Signs a transaction XDR with Freighter. Matches the SDK's `SignTransaction` shape. */
export async function signWithFreighter(xdrBase64: string): Promise<string> {
  if (typeof window === "undefined") throw new Error("Browser only");
  const { signTransaction } = await import("@stellar/freighter-api");
  const result = await signTransaction(xdrBase64, { networkPassphrase: NETWORK_PASSPHRASE });
  if (result.error) throw new Error(result.error);
  return result.signedTxXdr;
}
