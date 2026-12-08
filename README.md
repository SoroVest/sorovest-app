# sorovest-app

[![CI](https://github.com/SoroVest/sorovest-app/actions/workflows/test.yml/badge.svg)](https://github.com/SoroVest/sorovest-app/actions/workflows/test.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)

The grantor/beneficiary dashboard for **SoroVest** — a token vesting & grants
protocol for [Soroban](https://soroban.stellar.org/). See
[`sorovest-contracts`](https://github.com/SoroVest/sorovest-contracts) for the
on-chain contracts and [`sorovest-sdk`](https://github.com/SoroVest/sorovest-sdk)
for the TypeScript client this app is built on.

## What it does

- **Grantors** connect a wallet, fill in a beneficiary, token, amount, start
  date, optional cliff, and vesting duration, and create an on-chain vesting
  schedule — escrowed immediately by the `vesting-core` contract. They can
  revoke any schedule they created that's still revocable and unfinished.
- **Beneficiaries** see every schedule vesting to their wallet, with a
  cliff-then-linear progress bar, and can claim whatever's currently vested
  at any time — no need to wait for the schedule to finish.

## Stack

Next.js 14 (App Router) + TypeScript + Tailwind, Freighter for wallet
connection, `@sorovest/sdk` for all contract interaction, vitest for tests.

## Getting started

```bash
npm install
cp .env.example .env.local
# fill in a testnet RPC URL and the deployed contract ids
npm run dev
```

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Local dev server |
| `npm run build` | Production build |
| `npm run lint` | `next lint` |
| `npm test` | `vitest run` |

## Project layout

```
src/
├── app/            # routes: /, /grantor, /beneficiary
├── components/     # CreateScheduleForm, ScheduleCard, NavBar
├── context/        # WalletContext (Freighter connection state)
└── lib/            # clients.ts (SDK client factories), schema.ts (form
                     # validation), progress.ts (vesting-progress math,
                     # tested in progress.test.ts)
```

## Status

Live on Soroban Testnet. `sorovest-contracts` is deployed and verified
on-chain — see `.env.example` for the current `vesting-core` and `registry`
contract ids, which this app reads via `NEXT_PUBLIC_*` environment variables.

## License

MIT — see [LICENSE](./LICENSE).
