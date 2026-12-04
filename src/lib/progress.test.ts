import { describe, expect, it } from "vitest";
import { vestingProgress } from "./progress";

const DAY = 86_400n;

function schedule(overrides: Partial<Parameters<typeof vestingProgress>[0]> = {}) {
  return {
    totalAmount: 1_000n,
    startTime: 0n,
    cliffDuration: 10n * DAY,
    vestingDuration: 100n * DAY,
    revoked: false,
    revokedVestedAmount: 0n,
    ...overrides,
  };
}

describe("vestingProgress", () => {
  it("is before-cliff and 0% before the cliff ends", () => {
    const result = vestingProgress(schedule(), 5n * DAY);
    expect(result.phase).toBe("before-cliff");
    expect(result.fractionVested).toBe(0);
    expect(result.vestedAmount).toBe(0n);
  });

  it("is before-cliff at exactly one second before the cliff", () => {
    const result = vestingProgress(schedule(), 10n * DAY - 1n);
    expect(result.phase).toBe("before-cliff");
  });

  it("transitions to vesting exactly at the cliff", () => {
    const result = vestingProgress(schedule(), 10n * DAY);
    expect(result.phase).toBe("vesting");
    expect(result.vestedAmount).toBe(100n); // 10/100 of 1000
  });

  it("computes a mid-vesting fraction", () => {
    const result = vestingProgress(schedule(), 50n * DAY);
    expect(result.phase).toBe("vesting");
    expect(result.vestedAmount).toBe(500n);
    expect(result.fractionVested).toBeCloseTo(0.5, 5);
  });

  it("is fully-vested exactly at the end", () => {
    const result = vestingProgress(schedule(), 100n * DAY);
    expect(result.phase).toBe("fully-vested");
    expect(result.fractionVested).toBe(1);
    expect(result.vestedAmount).toBe(1_000n);
  });

  it("stays fully-vested after the end", () => {
    const result = vestingProgress(schedule(), 500n * DAY);
    expect(result.phase).toBe("fully-vested");
    expect(result.vestedAmount).toBe(1_000n);
  });

  it("freezes at the revoked amount instead of recomputing from now", () => {
    const result = vestingProgress(
      schedule({ revoked: true, revokedVestedAmount: 300n }),
      90n * DAY, // would be 90% if not revoked
    );
    expect(result.phase).toBe("vesting");
    expect(result.vestedAmount).toBe(300n);
    expect(result.fractionVested).toBeCloseTo(0.3, 5);
  });

  it("reports fully-vested if revoked after the schedule had already fully vested", () => {
    const result = vestingProgress(
      schedule({ revoked: true, revokedVestedAmount: 1_000n }),
      1_000n * DAY,
    );
    expect(result.phase).toBe("fully-vested");
  });

  it("handles a zero-amount schedule without dividing by zero", () => {
    const result = vestingProgress(schedule({ totalAmount: 0n }), 50n * DAY);
    expect(result.fractionVested).toBe(0);
  });
});
