# Cozy Cup Cafe — handoff

This is a static visual novel. Chapter mode is the original date story. Story mode is a separate September-to-December season. They share the scene kit and the art folder. They do not share a save.

Live site: https://wildrandy0908.github.io/cozy-cup-cafe/

## Run, build, deploy

Stack: Vite 7, React 19, TypeScript. No backend. `npm install`, then `npm run dev`.

`npm run build` is `tsc --noEmit && vite build`. Use that, not a bare `tsc`. `npm run preview` serves `dist`.

Vite `base` is `/cozy-cup-cafe/` (`vite.config.ts`). Public files must go through `asset()` in `src/game/asset.ts`, which prefixes `import.meta.env.BASE_URL`. A raw `/art/...` path 404s on GitHub Pages.

Deploy is `.github/workflows/pages.yml`. A push to `main` (or a manual run) uses Node 22, `npm ci`, `npm run build`, and uploads `dist` to GitHub Pages. Do not watch that workflow unless someone asks.

## Folder map

- `src/main.tsx` mounts `src/game/CozyCupCafe.tsx`.
- `src/game/CozyCupCafe.tsx` is chapter mode: the scripted date, the title screen, and the button that opens story mode.
- `src/game/scene.tsx` is the shared stage: `SceneStage`, typewriter, choice styles, city plates, and `closeArt()` sprite paths. Story mode imports this. Do not restyle chapter mode to change a story screen.
- `src/game/persist.ts` is the chapter save (`cozy-cup-cafe.v1`): dark mode, music, chapter progress.
- `src/game/theme.ts` is type scale and color tokens.
- `src/story/StoryMode.tsx` is the story shell: title and new-game flow, then the screen switch (map, apartment, bedroom, place, shift, meeting, outing, date, mall, shop, call, ending).
- `src/story/logic.ts` is the rules: time step, shifts, places, gifts, texts, photos, plans.
- `src/story/save.ts` loads and sanitizes the story save.
- `src/story/Phone.tsx` is the phone UI.
- `src/story/types.ts` is the story state shape.
- `src/story/time.ts` is the calendar.
- `src/story/data/` is content: people, bonds, locations, shifts, topics, mail, calls, outings, dates, items, news, thanks.
- `public/art/backgrounds/` is 1280x720 WebP plates. `public/art/<name>/` is character sprites.

## Chapter mode versus story mode

Chapter mode is one scripted route through the café, the library, the park, the lantern room, the orchard, and the shore. Its progress lives in `cozy-cup-cafe.v1`. Reset in chapter Settings calls `clearStoryFile()` as well, so it also wipes the season.

Story mode is a season. September 1 is a Monday. The player works part-time at the Cozy Cup, pays rent, and meets people around Harborlight. It is entered from the title screen and returns with `onExit`. New story behavior belongs in `src/story/`. Reuse chapter art or `scene.tsx` by importing it. Do not rewrite chapter beats to add a story feature.

Screens are a string on `StoryState.screen`: `bedroom`, `home` (apartment map), `room`, `map`, `scene`, `shift`, `meeting`, `outing`, `date`, `mall`, `shop`, `call`, `ending`. `openPlace` in `logic.ts` decides which one a map pin opens.

## State and save

Chapter key: `cozy-cup-cafe.v1` (`src/game/persist.ts`).

Story key: `cozy-cup-cafe.story.v1` (`STORY_STORAGE_KEY` in `src/story/save.ts`).

The story file envelope is `{ v: 1, autosave?: StoryState, slots: { slot1?: StoryState, slot2?: StoryState } }`. The inner state is `v: 2`. `sanitizeState` accepts an inner `v` of 1 or 2 and always writes 2. Autosave is written on every story update. Slot 1 and Slot 2 are explicit saves from the menu.

`sanitizeState` is the migration. Old saves keep loading if you:

- add a field to `StoryState` and `freshState`
- default that field inside `sanitizeState` when it is missing or the wrong shape
- keep the storage key

Do not invent a new key for an additive field. Drop or repair bad values rather than throwing. `cleanChat` keeps lines and, when present, `month`, `day`, `slot`, and `image`. It rejects `data:` image URLs. Photos, the outbox, `chatSeen`, and `phoneLook` are cleaned the same way.

Important state:

- `month` 9–12, `day`, `slot` (`earlyMorning`, `morning`, `noon`, `afternoon`, `evening`, `night`)
- `money`, `inventory` as `{ id, qty }[]` (older string inventories are stacked on load)
- `met`, `bonds`, `flags`, `inbox` (scripted mail read and reply ids)
- `chat` (one thread per person), `chatSeen` (how many lines have been shown), `outbox` (texts that have not landed yet)
- `photos` as asset references, `phoneLook`, `favorites`, `plans`
- `screen`, `placeId`, `room`, `shop`, `shift`, `meeting`, `outing`, `date`, `call`

`flags` is the junk drawer: `texted:<who>:<month>-<day>`, `usedText:<who>:<topicId>`, `gifted:<who>:<month>-<day>`, `dated:<who>`, `official:<who>`, `worked:<shiftId>:...`.

## Calendar, shifts, rent

`src/story/time.ts`. September 1 is day index 0 and a Monday. `dayIndex`, `weekdayOf`, `nextMoment`, `SLOTS`, `SLOT_LABEL`, `MONTH_DAYS`, `MONTH_LABEL`. `nextMoment` advances the slot. Night rolls to the next morning. The night of December 31 ends the season. Sleeping from night uses the same step, and the bedroom plays a short dawn fade. There is no place-name travel fade.

A shift is due when `shiftNow` matches the current slot and that shift id is not already worked. The player cannot travel or sleep through it (`SHIFT_BLOCK`). Shifts are early morning or evening only, six orders, with a break after three (`BREAK_AFTER` in `shifts.ts`). Pay is `SHIFT_BASE` (36) plus `SHIFT_TIP` (3) per correct order.

Dana's schedule is `WEEK_SCHEDULES` in `src/story/data/shifts.ts`. `scheduleForWeek(weekNumber)` rotates three weekly patterns. `shiftNow` and the Calendar app both read that list. Marlowe works every café shift except Friday evening, when the player runs the bar alone. The café is open early morning through evening, not at night. Visiting while the player is off the schedule and Marlowe is on it is a customer visit (chat, a pastry, a gift), not a shift.

Rent is $500 on the 1st (`src/story/data/rent.ts`). September starts prepaid (`rentPaid` includes 9). From October, unpaid rent after the 1st is late. The Rent app calls `payRent`. A reminder is dated the 28th.

The Calendar phone app shows the month, that day's shifts, rent on the 1st from October on, `NEWS` items for that date (`src/story/data/news.ts`), and `state.plans`.

## Relationships

`src/story/data/bonds.ts`. A bond is `{ track, status, level, points }`.

Friendship statuses, `status` 0–3: Acquaintance, Friend, Close Friend, Best Friend. Romance statuses, `status` 0–4: Flirty, Exclusive, Dating, Lover, Soulmate. `POINTS_PER_LEVEL` is 4. Points fill the level. Level 5 full moves to the next status at level 1. Negative points drop a level.

Romanceable: Marlowe, Wren, Saoirse, Vera, Lucia. Ellis, Dana, and Mom stay on the friendship track. A `flirt: true` choice on a romanceable acquaintance switches the track to Flirty and resets level. `flags["official:<id>"]` shows the label Girlfriend.

`bondReady`: a call needs Friend or any romance. An invite-over needs a romanceable person at Dating, or Close Friend. `dateReady` starts the chapter-3 date at the orchard (Marlowe), shore (Saoirse), or observatory (Wren) once romance status is at least Dating and `dated:<who>` is not set.

Text topic `gate`: `friend` (Friend or any romance), `close` (Close Friend, or Exclusive and up), `flirty` (on the romance track), `dating` (Dating and up). Used topic ids are `usedText:<who>:<id>` and are not offered again.

City map pins are emoji only (`pin` in `data/locations.ts`). The text name is still the button's aria-label and shows in the panel when a place is selected. Unvisited places show `?`. These emoji are the one exception to the no-emoji rule, which is for character text.

## Needs, skills, and activities

State: `needs` (`energy`, `hunger`, `hygiene`, `fun`, each 0–100), `skills` (`fitness`, `reading`, `music`, `cooking`, `charm`, as XP), and `visit` (`{ key, used }`, see below). Numbers and labels are in `src/story/data/needs.ts`. `sanitizeState` defaults all three when missing, so older saves load.

Decay: `step()` in `logic.ts` calls `decayNeeds`, so every slot that passes costs `DECAY` points (energy 10, hunger 10, hygiene 4, fun 6). `sleep()` refills energy (+80 from night, +25 at other slots). A stay-the-night invite refills +70. A need under `LOW_NEED` (25) is "low": skill XP from activities is halved (rounded down), and each low need takes 6 points off Invite Over odds. Nothing else punishes low needs yet.

Skills: a level is `floor(xp / 5)`, max 10. In Invite Over, each level adds 2 points of odds: the Activity action uses the person's skill (`HANGOUT_SKILL` in `logic.ts`: Marlowe and Lucia cooking, Wren reading, Saoirse music, Vera fitness), everything else uses Charm.

Activities: `src/story/data/activities.ts`. A place that costs time gives a visit `TIME_BUDGET` (3) units. Each activity costs 0, 1, or 2 units, and `visit.key` (`place:month-day-slot`) resets the count whenever the place or slot changes, so reloading cannot refill it. Heading back is what moves the clock. `limit: "day" | "slot"` uses a `act:<id>:...` flag. Home rooms (`home-bath`, `home-living`) cost 0 units and rely on `limit` only. `doActivity` and `activityBlock` do the work. To add one, add a row to `ACTIVITIES`. No other code needs to change.

Gym: three workouts (Full Body, Normal, Cardio) trade fitness XP for Energy and Hygiene (3 XP for -28 and -16, 2 XP for -18 and -10, 1 XP for -8 and -5), and the gym shower can be used once per visit slot.

Visit flow: opening a place can start a first-meeting scene, a date, or an outing (random event). Finishing a meeting or outing now lands on the place scene (`screen: "scene"`), where the activities are, and Head back is the only thing that moves the clock. Dates still end the visit on their own.

Cooking: `cookMeal` eats the meal right away (the `home-meal` effects from `ITEM_USE`), once per slot, and nothing goes into the inventory. The `home-meal` item still exists so older saves that hold one can use it. The Inventory app can delete one or a whole stack (`discardItem`).

Items: `ITEM_USE` in `items.ts` is what a consumable does. The Inventory app has a Use button for those. Needs show as a widget (`NeedsWidget` in `Phone.tsx`) above the app icons on the phone Home Screen. The Skills app (id `status`) shows skill levels.

## Invite Over (hangout)

Contact page, Invite Over. `beginCall(..., "hangout")` opens the call screen, which runs four rounds. Logic is in `logic.ts` (`playHangout`, `giftHangout`, `hangoutOdds`, `settleHangout`, `finishCall`), lines are in `src/story/data/hangout.ts`, the opening narration and decline text still come from `HANGOUT` in `calls.ts`. The old `choices` on those `HANGOUT` scripts are no longer used.

Actions: Chat, Do an activity, Flirt, Make a move. Flirt and Move only show on the romance track. A gift also counts as one round. Odds are `base + per * affinity`, where affinity is `status*5 + level-1` on romance and `status*3 + level-1` on friendship, clamped to 8%–95% (`HANGOUT_RULES`). The roll is a hash of person, day, slot, round and action, so a reload cannot reroll a round. The buttons show Likely, Good odds, Risky, or Long shot.

Mood starts at 0. Wins add 1/2/2/3 (chat/activity/flirt/move), losses subtract 1/1/1/2. Mood at or below -3 ends the night early: -3 bond points. After four rounds, mood 5 or more on the romance track at Dating or higher, in the evening or night slot, means they stay: +2 bond, and `finishCall` steps time to the next early morning with the dawn fade, and sets `stayed:<who>:<month>-<day>`. Otherwise they leave at the end of the evening (+1 bond if mood was 2 or more). `call.round`, `call.mood`, and `call.ending` are saved and sanitized in `save.ts`.

## Phone

`Phone.tsx` is a fixed frame: width `min(390px, 100vw - 32px)`, height `min(740px, 100dvh - 32px)`. The frame does not grow with content. The inner area scrolls, except Messages and a thread, which keep their own headers fixed and scroll only the list.

Apps, in `PhoneApp` and the `apps` array: Messages, Contacts, Rent, Inventory (those four are the dock), News, Calendar, Photos, Skills, Settings. The same union is copied on the `useState` in `StoryMode.tsx`. To add an app: extend both unions, add a glyph in `AppGlyph`, push an entry on `apps`, and render it in `PhoneShell`. If it should sit in the dock, put it in the first four.

Settings (`phoneLook`) stores wallpaper (the original home gradient, plus harbor, dusk, linen), sent-bubble color, accent, and text size.

Photos stores `{ id, src, alt, sprite?, month, day, slot }`. `src` is an asset URL or path, never image bytes. Take Photo uses the current screen's background and, if someone with a sprite is there, `closeArt`. An image on a `ChatLine` (`image`) shows inline in the thread. Tap it for a full-screen view with Save to Photos. Long-press and the small Save button on the bubble call the same `saveMessagePhoto`.

Threads: each line can store `month`, `day`, and `slot`. The thread shows `Oct 24 at 6:30 PM` when the day changes, and only the time when the slot changes on the same day. The plus button opens reply choices (mail replies, unused topics, or one repeating small-talk line when the list is empty). One player-started text per contact per day.

New lines from someone already in a thread, and gift thank-yous, sit in `outbox` until Messages or that thread is open. The list preview says `typing...`. On the thread, each received line is preceded by a three-dot bubble, then the full message. The player's own line appears immediately. `chatSeen` is how far the open thread has revealed, and it drives the blue unread dot together with unread mail.

## How to add content

Location: add a `LocationDef` in `src/story/data/locations.ts` (hours, `costsTime`, pin `x`/`y`, scene). The city map draws every location. `openPlace` handles meetings, dates, outings, then a plain scene. Home opens the apartment map and does not spend time. Locked pins show `?` until the id is in `unlocked`.

Mall stop: the `spots` array in `MallView` (`StoryMode.tsx`). `kind: "shop"` calls `openShop` (`florist`, `plush`, `food`). `kind: "event"` starts an outing whose id matches `src/story/data/outings.ts`.

Apartment room: the `rooms` array in `HomeMap`. Bedroom sets `screen: "bedroom"` (sleep and the menu). Other rooms set `screen: "room"` and `room`. Art and the one-line action live in `ROOM_LOOK`. Invite Over uses `bg_livingroom.webp`.

Character or contact: extend `PersonId`, add `PEOPLE` (and `DROP_INS` if they appear in the world), and a bond. Romanceable ids also go in `ROMANCEABLE`. Sprites go in `CLOSE` inside `scene.tsx`. Mom, Dana, and Ellis have no sprite. The list shows an initial in a gray circle. New people start absent from `met` until a meeting adds them. Marlowe, Ellis, Dana, and Mom start met.

Texts: `TextTopic` rows in `src/story/data/topics.ts`. Scripted incoming mail is `src/story/data/threads.ts`, plus generators in `mail.ts`, `marlowe.ts`, and `mom.ts`. `syncChat` copies mail into `chat`. Calls and invite-over lines are `src/story/data/calls.ts`.

Image texts: add a `PhotoText` in `src/story/data/photoTexts.ts`. Put the WebP in `public/art/photos/` and keep the photo's own aspect ratio (these are not 1280x720 backgrounds). `image` must be an `asset()` URL. `minStatus` is the romance status index (Exclusive is 1). `queuePhotoTexts` runs at the end of `syncChat` and again when the phone opens, so an old save that is already past the trigger sends the next time the phone is opened, once. The text line and the picture line go through `outbox`, so the thread shows typing dots, then the message, then the image. Replies are `replyPhotoText`. Each choice has a `delta` and a `follow` array. The sent flag is `photoText:<id>`. The answer flag is `photoReply:<id>`. Marlowe's towel selfie and Lucia's blue-wrap selfie both send once at Exclusive.

Events: place events are outings. Shift flavor is `src/story/data/work.ts` and break talk is `breakTalk.ts`. In-person chat lines are `talks.ts`. Dated one-offs are `src/story/data/events.ts`. News headlines are `src/story/data/news.ts`, matched by month and day.

Dates: `DateWho` in `dates.ts` and `types.ts`, beats in `dateBeats.ts`, backgrounds in `DATE_BG`, and `dateReady` in `logic.ts`. A planned day is a `Plan` (`bookPlan`). It cannot be a slot where `shiftNow` is set. When that slot arrives, Go calls `openPlace` (which starts the date scene if `dateReady`) and Skip applies `-3` plus a disappointed text.

Items and gifts: `ITEMS` in `src/story/data/items.ts` with `category` and optional `shop`. `GIFT_LIKES` is the preference list. `giveGift` is in person (break room, café visit, invite over) and queues a thank-you. `giveGiftDaily` is the contact-page Give Gift: romance track, or Mom at any stage, once per person per day. A liked gift is worth more. Mom's gift is a small friendship bump. Copy is `giftThanks` in `src/story/data/thanks.ts`.

## Art

Sprites are 720x1200 WebP. Close-ups live at `public/art/<id>/close_<expr>.webp` for Marlowe, Wren, and Saoirse (`neutral`, `happy`, `awkward`), with matching `portrait_` and `*_ch3` sets. Vera and Lucia each have a single `close.webp` used for every expression. `closeArt(who, expr)` in `scene.tsx` is the lookup.

Backgrounds are 1280x720 WebP in `public/art/backgrounds/`, named `bg_<place>.webp`. New plates are a center cover crop (`scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720`) at WebP quality about 80. Do not paint the source. For a portrait plate, check the crop still holds the subject. The guest room crop keeps the bed and the window.

`SceneStage` draws `image.src` and, on error, the gradient `placeholder` (`name`, `from`, `to`). A location can set both. Dropping the WebP at the `src` path replaces the gradient with no other change.

The observatory is still a placeholder. `locations.ts` points at `art/backgrounds/bg_observatory.webp`, and that file is not in the repo, so the night gradient shows. Apartment art that does exist: `bg_apartment` (the player's bedroom and the apartment map plate), `bg_bathroom`, `bg_livingroom`, `bg_kitchen`, `bg_guestroom`.

## Content rules

No puns. No emoji and no smileys in character text, including thanks and topics.

- Wren is thoughtful and bookish. She works at the library and takes care with words.
- Marlowe is a warm, teasing coworker. She bakes at the Cozy Cup and is saving toward her own place.
- Saoirse is a free-spirited musician. She plays at the Lantern Room and comes and goes.
- Vera has dry wit. She is confident, and loyal once she decides to be. She trains at the gym.
- Lucia is a warm, bubbly Italian single mom. She loves blue and cooking. Her child is mentioned and never shown.
- Mom is affectionate and a little nosy. She is not a romance.
- Dana Ruiz owns the café and writes the schedule. Ellis Ward is the landlord.

## Known issues and TODOs

- Observatory art is missing. Keep the gradient until a real `bg_observatory.webp` exists.
- `public/art/marlowe/selfie.webp`, `public/art/wren/selfie.webp`, and `public/art/saoirse/selfie.webp` are older portrait files and are not wired as texts. The live picture texts are `public/art/photos/marlowe_selfie_towel.webp` and `public/art/photos/lucia_selfie_office.webp`.
- Vera and Lucia do not have expression variants. One close sprite is used for all of them.
- Thank-you and newly unlocked texts wait in `outbox` until the player opens Messages or that thread. They do not appear while the phone is closed.
- The contact circle still crops portraits fairly tight (`Face` in `Phone.tsx`).
