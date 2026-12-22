# Open Arcade — Founding Five

Open Arcade is a small independent browser-game collection: one central launcher plus five separately addressable games. Each title can be launched inside the collection or opened directly at its own permanent page. Every game has a “back to arcade” link.

## The first five originals

| Game | Core mechanic | Direct page |
|---|---|---|
| Chronology | Reorder historical events into a timeline | `games/chronology/` |
| Atlas Blitz | Identify Indian states and Union Territories from geography clues on a schematic tile atlas | `games/atlas-blitz/` |
| The Archive | Solve three evidence-led investigative case files | `games/the-archive/` |
| Metro Architect | Connect required stations through five constrained railway grids | `games/metro-architect/` |
| Empire Ledger | Guide a civilisation through twelve years of resource and policy decisions | `games/empire-ledger/` |

## Hosting model

This is a static website. It does not need a Worker, Durable Object, database, API, server-side account system or build step. The game code runs in the visitor's browser.

- **Hosting:** GitHub Pages (or any static host).
- **Persistence:** browser `localStorage`, namespaced by game. Scores and personal bests stay on the current browser/device.
- **Sharing:** share links for X and Reddit, native device sharing where supported, copyable result text and downloadable score-card images generated with Canvas.
- **Offline:** a service worker caches the launcher, shared code and game pages after the first successful visit. Google Fonts are optional; local system fallbacks are provided.

Shared results are self-reported: without a backend, there is no server-side verification or cross-device leaderboard. Clearing browser data also clears local progress. This is intentional for the first static release.

## Deploy using GitHub's website (no terminal)

1. Create a new GitHub repository, for example `open-arcade`.
2. Upload the **contents** of this folder to the repository root. The root should directly contain `index.html`, `manifest.webmanifest`, `sw.js`, `assets/`, `shared/`, and `games/`.
3. Commit to `main`.
4. Open repository **Settings → Pages**.
5. Under **Build and deployment**, choose **Deploy from a branch**.
6. Select branch `main` and folder `/ (root)`, then Save.
7. GitHub will publish the launcher at `https://YOUR-USERNAME.github.io/REPOSITORY/`.

Each game has its own URL, for example:

- `https://YOUR-USERNAME.github.io/REPOSITORY/games/chronology/`
- `https://YOUR-USERNAME.github.io/REPOSITORY/games/atlas-blitz/`
- `https://YOUR-USERNAME.github.io/REPOSITORY/games/the-archive/`
- `https://YOUR-USERNAME.github.io/REPOSITORY/games/metro-architect/`
- `https://YOUR-USERNAME.github.io/REPOSITORY/games/empire-ledger/`

The individual pages include a permanent link to the launcher. The launcher can embed each game in a play window or open its standalone page.

## Project structure

```text
.
├── index.html
├── manifest.webmanifest
├── sw.js
├── assets/
│   ├── arcade-mark.svg
│   ├── launcher.css
│   └── launcher.js
├── shared/
│   ├── core.css
│   └── core.js
└── games/
    ├── chronology/
    ├── atlas-blitz/
    ├── the-archive/
    ├── metro-architect/
    └── empire-ledger/
```

## Development checks

If Node.js is available, `npm run verify` runs the smoke tests and syntax checks. No dependencies are required. These checks are optional for GitHub Pages deployment because the site is served as static files.

## Design principles

- A direct game page must work without the launcher.
- The launcher must be able to launch every game without requiring a second deployment.
- No accounts, trackers, ad slots, paid mechanics or in-game purchases.
- Personal records remain local and players can share results voluntarily.
- The five titles have separate mechanics, not five reskins of the same quiz.
