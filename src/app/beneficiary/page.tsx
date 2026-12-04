"use client";

import { useCallback, useEffect, useState } from "react";
import type { VestingSchedule } from "@sorovest/sdk";
import { useWalletContext } from "@/context/WalletContext";
import { getRegistryClient, getVestingClient } from "@/lib/clients";
import { ScheduleCard } from "@/components/ScheduleCard";

export default function BeneficiaryPage() {
  const { address, signTransaction } = useWalletContext();
  const [schedules, setSchedules] = useState<Map<bigint, VestingSchedule>>(new Map());
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [claimError, setClaimError] = useState<string | null>(null);
  const [claimingId, setClaimingId] = useState<bigint | null>(null);

  const refresh = useCallback(async () => {
    if (!address) return;
    setLoading(true);
    setLoadError(null);
    try {
      const registry = getRegistryClient();
      const vesting = getVestingClient();
      const ids = await registry.schedulesByBeneficiary(address, address);
      const entries = await Promise.all(
        ids.map(async (id) => [id, await vesting.getSchedule(id, address)] as const),
      );
      setSchedules(new Map(entries));
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to load schedules");
    } finally {
      setLoading(false);
    }
  }, [address]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function handleClaim(scheduleId: bigint) {
    if (!address) return;
    setClaimError(null);
    setClaimingId(scheduleId);
    try {
      const vesting = getVestingClient();
      await vesting.claim(scheduleId, address, signTransaction);
      await refresh();
    } catch (err) {
      setClaimError(err instanceof Error ? err.message : "Failed to claim");
    } finally {
      setClaimingId(null);
    }
  }

  if (!address) {
    return <p className="text-slate-600">Connect a wallet to view grants vesting to you.</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Your grants</h1>
        <p className="mt-1 text-sm text-slate-600">
          Claim whatever has vested at any time — you don&apos;t need to wait for a
          schedule to finish.
        </p>
      </div>

      {loadError && <p className="text-sm text-red-600">{loadError}</p>}
      {claimError && <p className="text-sm text-red-600">{claimError}</p>}
      {loading && <p className="text-sm text-slate-500">Loading…</p>}

      <div className="space-y-3">
        {[...schedules.entries()].map(([id, schedule]) => {
          const claimable = schedule.claimedAmount < schedule.revokedVestedAmount || !schedule.revoked;
          return (
            <ScheduleCard
              key={id.toString()}
              scheduleId={id}
              schedule={schedule}
              action={
                claimable ? (
                  <button
                    onClick={() => handleClaim(id)}
                    disabled={claimingId === id}
                    className="rounded-md bg-brand-600 px-3 py-1.5 text-sm text-white disabled:opacity-50"
                  >
                    {claimingId === id ? "Claiming…" : "Claim"}
                  </button>
                ) : undefined
              }
            />
          );
        })}
        {!loading && schedules.size === 0 && (
          <p className="text-sm text-slate-500">No grants found for this address.</p>
        )}
      </div>
    </div>
  );
}
