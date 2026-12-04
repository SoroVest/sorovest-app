import Link from "next/link";

export default function HomePage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Token vesting for Soroban</h1>
      <p className="text-slate-600">
        SoroVest lets teams, DAOs, and grant programs lock tokens for contributors,
        investors, or community members and release them on a schedule — linear
        vesting with an optional cliff, and optional revocability for employee-style
        grants.
      </p>
      <div className="flex gap-4">
        <Link
          href="/grantor"
          className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white"
        >
          Create a schedule
        </Link>
        <Link
          href="/beneficiary"
          className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium"
        >
          View my grants
        </Link>
      </div>
    </div>
  );
}
