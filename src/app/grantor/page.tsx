"use client";

import { useCallback, useEffect, useState } from "react";
import type { VestingSchedule } from "@sorovest/sdk";
import { useWalletContext } from "@/context/WalletContext";
import { getRegistryClient, getVestingClient } from "@/lib/clients";
import { CreateScheduleForm } from "@/components/CreateScheduleForm";
import { ScheduleCard } from "@/components/ScheduleCard";

export default function GrantorPage() {
  const { address, signTransaction } = useWalletContext();
  const [schedules, setSchedules] = useState<Map<bigint, VestingSchedule>>(new Map());
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!address) return;
    setLoading(true);
    setLoadError(null);
    try {
      const registry = getRegistryClient();
      const vesting = getVestingClient();
      const ids = await registry.schedulesByGrantor(address, address);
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

  async function handleRevoke(scheduleId: bigint) {
    if (!address) return;
    try {
      const vesting = getVestingClient();
      await vesting.revoke(scheduleId, address, signTransaction);
      await refresh();
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to revoke schedule");
    }
  }

  if (!address) {
    return <p className="text-slate-600">Connect a wallet to create and manage vesting schedules.</p>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Create a vesting schedule</h1>
        <p className="mt-1 text-sm text-slate-600">
          Tokens are escrowed by the vesting-core contract immediately; the beneficiary
          can claim whatever has vested at any time.
        </p>
      </div>

      <CreateScheduleForm onCreated={refresh} />

      <div>
        <h2 className="text-lg font-semibold">Schedules you&apos;ve created</h2>
        {loadError && <p className="mt-2 text-sm text-red-600">{loadError}</p>}
        {loading && <p className="mt-2 text-sm text-slate-500">Loading…</p>}
        <div className="mt-3 space-y-3">
          {[...schedules.entries()].map(([id, schedule]) => (
            <ScheduleCard
              key={id.toString()}
              scheduleId={id}
              schedule={schedule}
              action={
                schedule.revocable && !schedule.revoked ? (
                  <button
                    onClick={() => handleRevoke(id)}
                    className="rounded-md border border-red-300 px-3 py-1.5 text-sm text-red-600"
                  >
                    Revoke
                  </button>
                ) : undefined
              }
            />
          ))}
          {!loading && schedules.size === 0 && (
            <p className="text-sm text-slate-500">No schedules yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
