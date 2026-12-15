# PROJECT EMPIRE

A mobile-first 2D modern-world business and life simulator.

## Implemented systems

- **Phase 0 — Foundation:** TypeScript + Vite, responsive interface, local versioned saves, automated checks and Android APK workflow.
- **Phase 1 — Career:** Player profile, starting cash, job, salary, promotions, daily calendar and living costs.
- **Phase 2 — Business:** Acquire businesses, hire staff, upgrade operations and calculate daily profit.
- **Phase 3 — Real estate:** Purchase residential and commercial properties; collect rent and pay maintenance.
- **Phase 4 — Financial systems:** Daily income tax, loans, debt limits, interest and repayments.
- **Phase 5 — Investments:** Buy and sell fund/sector shares; prices change with the in-game day and risk level.
- **Phase 6 — Living world:** Rotating city conditions affect business income and create changing daily reports.
- **Phase 7 — Luxury & lifestyle:** Purchase premium vehicles, homes and collectibles; each asset has ongoing upkeep.
- **Phase 8 — Endless empire:** Open repeatable business branches, track estimated net worth and prestige, and climb rising business ranks with no fixed ending.
- **Phase 9 — Contracts & reputation:** Complete rotating client objectives for cash rewards and reputation; progress is measured from your actual company assets and operations.
- **Phase 10 — Empire headquarters:** Upgrade a central headquarters for company-wide business efficiency, unlock achievements and build permanent reputation.

## Run locally

```bash
npm install
npm run dev
```

## Verify and build

```bash
npm test
npm run build
```

Android debug APKs are built by the **Build Project Empire APK** GitHub Actions workflow. Open the Actions tab, select a successful run, then download the `project-empire-debug-apk` artifact.

## Save data

The game saves locally in the browser/WebView. Older saves are migrated with defaults for property, investments, debt, world events, luxury assets, contracts, reputation, headquarters and achievements; existing career and business progress is preserved.

This is an early playable foundation. Economy balancing, richer simulation, additional locations, and more content remain in development.
