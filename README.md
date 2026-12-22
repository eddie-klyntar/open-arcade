# Open Arcade — Founding Five

One independent browser-game collection: a central launcher plus five separately addressable games. Each title can be played inside the launcher or opened directly at its own permanent page.

## The five originals

- **Chronology** — reorder historical events into a timeline.
- **Atlas Blitz** — identify Indian states and Union Territories from geography clues.
- **The Archive** — solve evidence-led investigative case files.
- **Metro Architect** — connect stations through constrained railway grids.
- **Empire Ledger** — guide a civilisation through twelve years of resource and policy decisions.

## Hosting

This is a static website. It requires no Worker, Durable Object, database, API or server-side account system. Game code runs in the visitor's browser.

- Hosting: GitHub Pages or any static host.
- Persistence: browser localStorage, namespaced by game.
- Sharing: X, Reddit, native device sharing where supported, copyable results and downloadable Canvas score cards.
- Offline: service worker caches the launcher, shared code and game pages after the first visit.

Scores are local and self-reported: there is no server-side verification or cross-device leaderboard. Clearing browser data clears local progress.

## Publish with GitHub Pages (no terminal)

1. Upload the contents of the project ZIP into this repository, preserving folders.
2. Open **Settings → Pages**.
3. Choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.

Launcher: https://eddie-klyntar.github.io/open-arcade/

## Structure

```text
.
├── index.html
├── manifest.webmanifest
├── sw.js
├── assets/
├── shared/
├── games/
│   ├── chronology/
│   ├── atlas-blitz/
│   ├── the-archive/
│   ├── metro-architect/
│   └── empire-ledger/
└── tests/
```

No accounts, trackers, ad slots, paid mechanics or in-game purchases.
