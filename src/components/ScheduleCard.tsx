"use client";

import { useState } from "react";
import type { VestingSchedule } from "@sorovest/sdk";
import { vestingProgress } from "@/lib/progress";

interface Props {
  scheduleId: bigint;
  schedule: VestingSchedule;
  /** Rendered by the caller — grantors get a revoke button, beneficiaries get a claim button. */
  action?: React.ReactNode;
}

/** Displays one schedule's terms plus its cliff→linear vesting progress bar. */
export function ScheduleCard({ scheduleId, schedule, action }: Props) {
  const [now] = useState(() => BigInt(Math.floor(Date.now() / 1000)));
  const progress = vestingProgress(schedule, now);

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">Schedule #{scheduleId.toString()}</span>
        {schedule.revoked && <span className="text-xs font-medium text-amber-600">Revoked</span>}
      </div>

      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full bg-brand-500 transition-all"
          style={{ width: `${Math.round(progress.fractionVested * 100)}%` }}
        />
      </div>
      <p className="mt-1 text-xs text-slate-500">
        {progress.phase === "before-cliff" && "Vesting hasn't started yet (cliff not reached)"}
        {progress.phase === "vesting" && `${Math.round(progress.fractionVested * 100)}% vested`}
        {progress.phase === "fully-vested" && "Fully vested"}
      </p>

      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
