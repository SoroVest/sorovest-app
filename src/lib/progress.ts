import { vestedAmount, type VestingMathInput } from "@sorovest/sdk";

export type VestingPhase = "before-cliff" | "vesting" | "fully-vested";

export interface VestingProgress {
  phase: VestingPhase;
  /** 0–1, vested amount over total amount. Pins to the frozen amount once revoked. */
  fractionVested: number;
  vestedAmount: bigint;
}

/**
 * Pure render-state computation for `ScheduleCard`'s progress bar — given a
 * schedule and a point in time, how far along is it, and in which phase.
 * Delegates the actual vesting math to `@sorovest/sdk`'s `vestedAmount`, so
 * this stays provably consistent with both the contract and the SDK's own
 * client-side math, and only adds the UI-facing phase/fraction framing.
 */
export function vestingProgress(schedule: VestingMathInput, now: bigint): VestingProgress {
  const vested = vestedAmount(schedule, now);
  const fractionVested = schedule.totalAmount === 0n ? 0 : Number(vested) / Number(schedule.totalAmount);

  const cliffEnd = schedule.startTime + schedule.cliffDuration;
  const vestingEnd = schedule.startTime + schedule.vestingDuration;

  let phase: VestingPhase;
  if (schedule.revoked) {
    phase = fractionVested >= 1 ? "fully-vested" : "vesting";
  } else if (now < cliffEnd) {
    phase = "before-cliff";
  } else if (now >= vestingEnd) {
    phase = "fully-vested";
  } else {
    phase = "vesting";
  }

  return { phase, fractionVested, vestedAmount: vested };
}
