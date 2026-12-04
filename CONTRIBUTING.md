# Contributing to sorovest-app

Thanks for your interest in contributing to SoroVest!

## Workflow

### 1. Fork & clone

```bash
git clone https://github.com/<your-username>/sorovest-app.git
cd sorovest-app
npm install
```

### 2. Set up your environment

```bash
cp .env.example .env.local
# fill in a testnet RPC URL and the deployed contract ids
```

### 3. Create a branch

```bash
git checkout -b fix/short-description
# or: feat/short-description
```

### 4. Make your change

- Keep PRs scoped to one logical change.
- Add or update tests for anything in `src/lib/` — that's where the
  non-trivial logic (form validation, vesting-progress math) lives, and it
  should stay covered.
- Run `npm run lint`, `npx tsc --noEmit`, `npm test`, and `npm run build`
  locally before opening a PR — CI runs all four.

### 5. Open a PR

Describe what changed and why. Link any related issue.

## Code style

- TypeScript strict mode is on — don't add `any` escapes without a comment
  explaining why it's unavoidable.
- `@sorovest/sdk` types (`VestingSchedule`, `CreateScheduleInput`, etc.) are
  the source of truth for on-chain data shapes — if a contract interface
  changes, the SDK updates first, then this app.
