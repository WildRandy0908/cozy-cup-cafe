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

## Story mode

Story Mode is a separate season on the title screen. It does not use chapter saves or save codes. Those stay in `localStorage` under `cozy-cup-cafe.v1`. The season is `cozy-cup-cafe.story.v1`: an autosave, plus slot 1 and slot 2 from the in-game menu.

You name yourself, pick pronouns, and pick a usual drink. There is no portrait. From September 1 through the night of December 31 you have mornings, afternoons, evenings, and nights. Home is an apartment. The bed advances the clock. The door opens a city map. The phone is a placeholder.

You are the barista at the Cozy Cup. Marlowe is your coworker and does the baking there. She is on most shifts. There is no bakery on the map. The North Orchard is only trees on the edge of the city. Wren and Saoirse can show up as customers, or out in the city, on the days listed in the data.

Places you have not visited yet are still visible. The first visit marks them, and they stay marked. A visit spends the current part of the day. Going home does not. Shifts pay when you clock out.

### Adding to the season later

Data lives in `src/story/data/`. Copy is plain text. No puns, and no new character art until it has been reviewed.

- **A place:** add an object to `locations.ts`. Set `hours` (time slots, and weekdays or months if it is not always open), `costsTime`, and map `x` / `y`. Leave `startsUnlocked` false so the first visit marks it.
- **A shift:** add an entry to `shifts.ts`. `coworkerId: "marlowe"` means she is in the kitchen that shift, with a `coworkerLine`. `coworkerId: null` and a `coverNote` means she is off and you run the bar alone. `shiftsForCoworker("marlowe")` is the list a later route can follow. Orders are the `SHIFT_ORDERS` list.
- **Someone passing through:** add a `DropIn` in `people.ts` for Wren or Saoirse. Use `role: "customer"` at the café and `role: "out"` anywhere else. Do not put Marlowe on another map location. She works at the café.
- **A holiday or dated scene:** add a `DatedEvent` in `events.ts`. Set `month`, `day`, and an optional `slot`. It shows as a banner that day.
- **Pronouns in a line:** write `{name}`, `{drink}`, `{subject}`, `{Subject}`, `{object}`, `{possessive}`, `{Possessive}`, `{reflexive}`, `{is}` (is/are), or `{was}` (was/were). `fill()` in `pronouns.ts` does the replacement.
- **Contacts, hearts, inventory:** people you meet are already in `StoryState.met`. A later phone can read that list. Hearts would be a `Record<characterId, number>` on the save. A shop would spend `money` and append an `inventory` array. Keep using `flags` for one-off facts such as `worked:<shiftId>:<month>-<day>`. Do not write story fields into the chapter save.

## Deploy

`.github/workflows/pages.yml` builds the site and publishes `dist` to GitHub Pages on every push to `main`.

Turn that on once, in the repo on GitHub:

1. Open **Settings**.
2. Open **Pages** (under Code and automation).
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.

After that, merging to `main` publishes https://wildrandy0908.github.io/cozy-cup-cafe/ . You can also add the site to the iPhone home screen from Safari's Share menu.
