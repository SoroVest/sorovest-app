"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createScheduleSchema, toCreateScheduleInput, type CreateScheduleFormValues } from "@/lib/schema";
import { getVestingClient } from "@/lib/clients";
import { useWalletContext } from "@/context/WalletContext";

interface Props {
  /** Called with the new schedule id once creation succeeds, so the parent can refresh its list. */
  onCreated: (scheduleId: bigint) => void;
}

export function CreateScheduleForm({ onCreated }: Props) {
  const { address, signTransaction } = useWalletContext();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateScheduleFormValues>({
    resolver: zodResolver(createScheduleSchema),
    defaultValues: { revocable: true, cliffDays: 0 },
  });

  async function onSubmit(values: CreateScheduleFormValues) {
    if (!address) {
      setSubmitError("Connect a wallet first");
      return;
    }
    setSubmitError(null);
    setSubmitting(true);
    try {
      const input = toCreateScheduleInput(values, address);
      const client = getVestingClient();
      const scheduleId = await client.createSchedule(input, signTransaction);
      onCreated(scheduleId);
      reset();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Failed to create schedule");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
      <div>
        <label className="block text-sm font-medium">Beneficiary address</label>
        <input {...register("beneficiary")} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm" placeholder="G..." />
        {errors.beneficiary && <p className="mt-1 text-sm text-red-600">{errors.beneficiary.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium">Token contract address</label>
        <input {...register("token")} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm" placeholder="C..." />
        {errors.token && <p className="mt-1 text-sm text-red-600">{errors.token.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium">Total amount</label>
        <input type="number" step="any" {...register("totalAmount")} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
        {errors.totalAmount && <p className="mt-1 text-sm text-red-600">{errors.totalAmount.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium">Start date</label>
        <input type="date" {...register("startDate")} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
        {errors.startDate && <p className="mt-1 text-sm text-red-600">{errors.startDate.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium">Cliff (days)</label>
          <input type="number" {...register("cliffDays")} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
          {errors.cliffDays && <p className="mt-1 text-sm text-red-600">{errors.cliffDays.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium">Vesting duration (days)</label>
          <input type="number" {...register("vestingDays")} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
          {errors.vestingDays && <p className="mt-1 text-sm text-red-600">{errors.vestingDays.message}</p>}
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" {...register("revocable")} />
        Revocable (unvested tokens return to you if revoked)
      </label>

      {submitError && <p className="text-sm text-red-600">{submitError}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        {submitting ? "Creating…" : "Create schedule"}
      </button>
    </form>
  );
}
