import { z } from "zod";

/** A loose but real check for a Stellar G.../C... strkey — 56 chars, G or C prefix. */
const strkey = z
  .string()
  .trim()
  .regex(/^[GC][A-Z0-9]{55}$/, "Must be a valid Stellar address (G... or C...)");

/**
 * Validates the grantor form's raw string inputs before converting to the
 * `bigint`/Unix-timestamp shapes `@sorovest/sdk`'s `CreateScheduleInput` expects.
 */
export const createScheduleSchema = z
  .object({
    beneficiary: strkey,
    token: strkey,
    totalAmount: z.coerce.number().positive("Amount must be greater than zero"),
    startDate: z.string().min(1, "Start date is required"),
    cliffDays: z.coerce.number().int().min(0, "Cliff can't be negative"),
    vestingDays: z.coerce.number().int().positive("Vesting duration must be greater than zero"),
    revocable: z.boolean(),
  })
  .refine((data) => data.cliffDays <= data.vestingDays, {
    message: "Cliff can't exceed the total vesting duration",
    path: ["cliffDays"],
  });

export type CreateScheduleFormValues = z.infer<typeof createScheduleSchema>;

const DAY_SECONDS = 86_400;

/** Converts validated form values into the SDK's on-chain integer/second units. */
export function toCreateScheduleInput(
  values: CreateScheduleFormValues,
  grantor: string,
) {
  return {
    grantor,
    beneficiary: values.beneficiary,
    token: values.token,
    totalAmount: BigInt(Math.round(values.totalAmount * 1e7)), // stroops (7 decimal places)
    startTime: BigInt(Math.floor(new Date(values.startDate).getTime() / 1000)),
    cliffDuration: BigInt(values.cliffDays * DAY_SECONDS),
    vestingDuration: BigInt(values.vestingDays * DAY_SECONDS),
    revocable: values.revocable,
  };
}
