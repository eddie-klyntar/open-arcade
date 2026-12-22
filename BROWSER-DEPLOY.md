# Publish Open Arcade on GitHub Pages (browser only)

## Create the repository

1. On GitHub, click **New repository**.
2. Name it `open-arcade`.
3. Set visibility to **Public** (GitHub Free supports Pages for public repositories).
4. Leave **Add a README**, `.gitignore` and license unchecked; this package already contains its own README.
5. Create the repository.

## Upload the project

1. Download `Open-Arcade-Founding-Five-v1.0.zip` and extract it in File Explorer.
2. Open the extracted folder. You should see `index.html`, `README.md`, `BROWSER-DEPLOY.md`, `assets`, `shared`, `games`, `tests`, `sw.js` and `manifest.webmanifest`.
3. In the empty GitHub repository, choose **Add file → Upload files**.
4. Upload the *contents* of the extracted folder, not the outer folder and not the ZIP as one file. Preserve the folder structure.
5. Commit directly to `main`.

The repository root must contain `index.html` directly. `games`, `shared` and `assets` must remain folders.

## Enable GitHub Pages

1. Open repository **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select branch `main` and folder `/ (root)`.
4. Save. No build command, Node.js, GitHub Actions workflow or terminal is required.

The public launcher URL will be:

`https://eddie-klyntar.github.io/open-arcade/`

Individual game URLs:

- `https://eddie-klyntar.github.io/open-arcade/games/chronology/`
- `https://eddie-klyntar.github.io/open-arcade/games/atlas-blitz/`
- `https://eddie-klyntar.github.io/open-arcade/games/the-archive/`
- `https://eddie-klyntar.github.io/open-arcade/games/metro-architect/`
- `https://eddie-klyntar.github.io/open-arcade/games/empire-ledger/`

GitHub Pages may take a short time to publish after saving. The Pages settings screen will show the published URL when ready.

## Update later

Use GitHub's browser file editor or **Add file → Upload files** to commit updates to `main`. GitHub Pages republishes from the selected branch automatically.

## Local verification is optional

There are no runtime dependencies. If you have Node.js 20+ available, `npm run verify` runs five smoke tests and syntax checks. This is not required for publishing.
