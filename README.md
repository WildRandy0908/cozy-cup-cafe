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

You name yourself, pick pronouns, and pick a usual drink. There is no portrait. From September 1 through the night of December 31 the day has six parts: early morning, morning, noon, afternoon, evening, and night. Home is an apartment scene. The bed advances the clock. The door opens a city map. Scenes use the same full-screen background, sprite, and dialogue dock as the chapters. Where the repo has no honest background yet, the scene is a soft gradient with the place name.

The phone works anywhere except during a shift. Marlowe, Ellis Ward (the landlord), and Dana Ruiz (the café owner) are in Contacts from day one. Messages are short scripted threads: they text first, and you pick a reply. Replies set flags for later. The Rent app shows the $500 due on the 1st, your money, whether the month is paid or late, a Pay Rent button, and a short payment history.

You are the barista at the Cozy Cup. Dana texts the week's shifts on day one, then again each Sunday evening. Those texts and the shifts you can work come from the same weekly list, and the list changes a little from week to week. Marlowe bakes on the scheduled shifts except Friday evening, when she leaves a note. Missing a scheduled shift gets a short note from Dana. There is no bakery on the map. The North Orchard uses the chapter orchard painting. The South Shore uses the chapter beach. Wren and Saoirse use their chapter sprites when they appear.

A phase-1 story save still loads. Its four day parts stay morning, afternoon, evening, and night. An old Tuesday morning shift id is read as the new early-morning opening.

Places you have not visited yet are still visible. The first visit marks them, and they stay marked. A visit spends the current part of the day. Going home does not. Shifts pay when you clock out.

### Adding to the season later

Data lives in `src/story/data/`. Copy is plain text. No puns, and no new character art until it has been reviewed.

- **A place:** add an object to `locations.ts`. Set `hours`, `costsTime`, map `x` / `y`, and `scene`. `scene` is either `{ src, alt }` for a picture in `public/art/` or `{ name, from, to }` for a gradient until art exists. Leave `startsUnlocked` false so the first visit marks it.
- **A shift:** the weeks live in `WEEK_SCHEDULES` in `shifts.ts`. Dana's text and the shift you can start both read that list. A weekday and slot that already has a `SHIFTS` entry uses it. Anything else uses the short template, with Marlowe in the kitchen unless it is Friday evening.
- **Someone passing through:** add a `DropIn` in `people.ts` with an `expr` (`neutral`, `happy`, or `awkward`). Use `role: "customer"` at the café and `role: "out"` anywhere else. Do not put Marlowe on another map location.
- **A text:** add a thread to `threads.ts`. It appears in Messages once that person is in `met`. `incoming` is what they send first. Each reply has `setFlag`. `reactions` is what they send back. A later invite ("meet me at the park Saturday afternoon") is another thread gated on a flag. Hearts would be a `Record<characterId, number>` on the save. A shop app would spend `money` and append an `inventory` array. Keep one-off facts in `flags`, including `worked:<shiftId>:<month>-<day>`.
- **A holiday:** add a `DatedEvent` in `events.ts`. It is spoken at home during that part of the day.
- **Pronouns in a line:** `{name}`, `{drink}`, `{subject}`, `{Subject}`, `{object}`, `{possessive}`, `{Possessive}`, `{reflexive}`, `{is}` (is/are), `{was}` (was/were).
- Do not write story fields into the chapter save.

## Deploy

`.github/workflows/pages.yml` builds the site and publishes `dist` to GitHub Pages on every push to `main`.

Turn that on once, in the repo on GitHub:

1. Open **Settings**.
2. Open **Pages** (under Code and automation).
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.

After that, merging to `main` publishes https://wildrandy0908.github.io/cozy-cup-cafe/ . You can also add the site to the iPhone home screen from Safari's Share menu.
