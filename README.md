# Cozy Cup Café: Date Night

A small café dating story with Wren, Marlowe, and Saoirse. Three chapters each. It is built to be played in the phone browser, especially Safari on an iPhone.

Live site, once GitHub Pages is turned on: https://wildrandy0908.github.io/cozy-cup-cafe/

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:5173/cozy-cup-cafe/

The site is served from `/cozy-cup-cafe/` so the same build works on GitHub Pages.

```bash
npm run build
npm run preview
```

The preview is at http://localhost:4173/cozy-cup-cafe/

## Saving

Progress is stored in this browser (`localStorage`) and comes back after a reload. Settings also has a save code you can copy onto another device. Codes look like `CC1.<payload>.<checksum>`. Codes from the previous version still load.

The in-game light/dark toggle and the music switch are remembered too. On a first visit, light or dark follows the phone.

## Add art or a chapter

Pictures live in `public/art/` as WebP files. Keep each one to a few hundred KB so it stays comfortable on a phone. Paths in the game go through `asset()` in `src/game/asset.ts`, which adds the `/cozy-cup-cafe/` prefix.

Layout:

- `public/art/<name>/portrait_<expr>.webp` and `close_<expr>.webp` for the café outfit (`neutral`, `happy`, `awkward`)
- `public/art/<name>/selfie.webp` for the Chapter 2 photo
- `public/art/<name>_ch3/` for a Chapter 3 outfit
- `public/art/backgrounds/` for scene backgrounds

Chapter 3 is data in `CH3_SCRIPTS` inside `src/game/CozyCupCafe.tsx`. Wren's planetarium, Marlowe's orchard, and Saoirse's beach are the pattern. A new date (the bookstore, the farmers market, and the others that still say "coming soon") needs:

1. Outfit art and backgrounds under `public/art/`.
2. Entries in `CLOSE_C3`, `PORTRAIT_C3`, and `CH3_BACKGROUNDS`.
3. One `CH3_SCRIPTS` entry whose `location` matches the Chapter 2 location id in `CH2_SCRIPTS`.
4. Bio facts in `BIO_FACTS`, plus an achievement and a gallery tile if you want those to unlock.

Chapter 4 is still "coming soon" in the story.

## Deploy

`.github/workflows/pages.yml` builds the site and publishes `dist` to GitHub Pages on every push to `main`.

Turn that on once, in the repo on GitHub:

1. Open **Settings**.
2. Open **Pages** (under Code and automation).
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.

After that, merging to `main` publishes https://wildrandy0908.github.io/cozy-cup-cafe/ . You can also add the site to the iPhone home screen from Safari's Share menu.
