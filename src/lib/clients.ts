import { VestingClient, RegistryClient } from "@sorovest/sdk";

/**
 * Soroban RPC + network config shared by every client instance, read once
 * from the env vars set in `next.config.js`.
 */
function invokerConfig(contractId: string) {
  const rpcUrl = process.env.NEXT_PUBLIC_RPC_URL;
  if (!rpcUrl) {
    throw new Error("NEXT_PUBLIC_RPC_URL is not configured");
  }
  return {
    rpcUrl,
    contractId,
    networkPassphrase:
      process.env.NEXT_PUBLIC_STELLAR_NETWORK === "mainnet"
        ? "Public Global Stellar Network ; September 2015"
        : "Test SDF Network ; September 2015",
  };
}

/** Builds a `VestingClient` pointed at the deployed vesting-core contract. */
export function getVestingClient(): VestingClient {
  const contractId = process.env.NEXT_PUBLIC_VESTING_CORE_CONTRACT_ID;
  if (!contractId) {
    throw new Error("NEXT_PUBLIC_VESTING_CORE_CONTRACT_ID is not configured");
  }
  return new VestingClient(invokerConfig(contractId));
}

/** Builds a `RegistryClient` pointed at the deployed registry contract. */
export function getRegistryClient(): RegistryClient {
  const contractId = process.env.NEXT_PUBLIC_REGISTRY_CONTRACT_ID;
  if (!contractId) {
    throw new Error("NEXT_PUBLIC_REGISTRY_CONTRACT_ID is not configured");
  }
  return new RegistryClient(invokerConfig(contractId));
}
