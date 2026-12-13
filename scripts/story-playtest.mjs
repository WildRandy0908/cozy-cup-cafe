import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:4173/cozy-cup-cafe/";
const shots = process.env.SHOTS ?? "/opt/cursor/artifacts";

const browser = await chromium.launch({ headless: true });
const pageErrors = [];
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  colorScheme: "light",
  reducedMotion: "reduce",
});
const page = await context.newPage();
page.setDefaultTimeout(15000);
page.on("pageerror", (err) => pageErrors.push(String(err)));

async function noXScroll(label) {
  const box = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
  }));
  if (box.sw > box.cw + 1) throw new Error(`${label}: horizontal scroll ${box.sw} > ${box.cw}`);
}

async function openPhone() {
  const buttons = page.getByRole("button", { name: /^Phone/ });
  const n = await buttons.count();
  await buttons.nth(Math.max(0, n - 1)).click();
}

async function restOnce() {
  const before = await page.locator("body").innerText();
  await page.getByRole("button", { name: /Rest until|Sleep until/ }).click();
  await page.waitForFunction((prev) => document.body.innerText !== prev, before);
}

async function goHome() {
  if (await page.getByRole("button", { name: "Go out", exact: true }).isVisible().catch(() => false)) return;
  await page.getByRole("button", { name: /Your apartment/ }).click();
  await page.getByRole("button", { name: "Go home", exact: true }).click();
  await page.getByRole("button", { name: "Go out", exact: true }).waitFor();
}

try {
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await page.getByRole("heading", { name: "Who's joining you today?" }).waitFor();
  await page.getByRole("button", { name: /Title/ }).click();
  const chapterBefore = await page.evaluate(() => localStorage.getItem("cozy-cup-cafe.v1"));

  await page.evaluate(() => {
    localStorage.setItem(
      "cozy-cup-cafe.story.v1",
      JSON.stringify({
        v: 1,
        autosave: {
          v: 1,
          player: { name: "Alex", pronouns: "they", favoriteDrink: "Honey matcha" },
          month: 9,
          day: 1,
          slot: "morning",
          money: 21,
          unlocked: ["home", "cafe"],
          met: ["marlowe"],
          flags: { "worked:tue-morning:9-2": true },
          screen: "bedroom",
        },
        slots: {},
      }),
    );
  });
  await page.getByRole("button", { name: "Story Mode", exact: true }).click();
  await page.getByRole("button", { name: /Continue/ }).click();
  await page.getByText("Mon · Sep 1 · Morning").waitFor();
  await page.getByText("$21").waitFor();
  await openPhone();
  await page.getByRole("button", { name: /Contacts/ }).click();
  await page.getByText("Marlowe").waitFor();
  await page.getByRole("button", { name: "Close", exact: true }).click();
  const migrated = await page.evaluate(() => {
    const file = JSON.parse(localStorage.getItem("cozy-cup-cafe.story.v1") || "{}");
    return file.autosave;
  });
  if (migrated.v !== 2 || migrated.slot !== "morning") throw new Error(`phase-1 save did not migrate: ${JSON.stringify(migrated)}`);
  if (!migrated.flags["worked:tue-early:9-2"]) throw new Error("old shift flag was not renamed");
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await page.getByRole("button", { name: "Back to title", exact: true }).click();

  await page.evaluate(() => localStorage.removeItem("cozy-cup-cafe.story.v1"));
  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Story Mode", exact: true }).click();
  await page.getByRole("button", { name: "New story", exact: true }).click();
  await page.getByRole("textbox", { name: "Name" }).fill("Alex");
  await page.getByRole("button", { name: "they/them", exact: true }).click();
  await page.getByRole("button", { name: "Begin the season", exact: true }).click();
  await page.getByText("They are on the bar at the Cozy Cup.").waitFor();
  await page.getByText("Mon · Sep 1 · Early Morning").waitFor();
  await noXScroll("bedroom");
  await page.screenshot({ path: `${shots}/screenshot_story_bedroom.png` });
  await openPhone();
  await page.getByRole("button", { name: /Contacts/ }).click();
  await page.getByText("haven't met anyone").waitFor();
  await page.getByRole("button", { name: "Close", exact: true }).click();

  for (let i = 0; i < 6; i++) await restOnce();
  await page.getByText("Tue · Sep 2 · Early Morning").waitFor();
  await page.getByRole("button", { name: "Go out", exact: true }).click();
  await page.getByRole("button", { name: /Cozy Cup Café/ }).click();
  await page.getByRole("button", { name: "Work the opening shift", exact: true }).click();
  await page.getByText("You're on bar. I'll stay on the ovens.").waitFor();
  const scene = await page.evaluate(() =>
    [...document.images].map((img) => ({ alt: img.alt, src: img.currentSrc || img.src, w: img.naturalWidth })),
  );
  if (!scene.some((img) => img.alt.includes("Marlowe the bear"))) throw new Error(`no Marlowe sprite ${JSON.stringify(scene)}`);
  if (!scene.some((img) => img.src.includes("bg_interior.webp") && img.w === 1280)) throw new Error(`café background missing ${JSON.stringify(scene)}`);
  await page.screenshot({ path: `${shots}/screenshot_story_shift.png` });
  await page.getByRole("button", { name: "Open the bar", exact: true }).click();
  if (!(await page.evaluate(() => [...document.images].some((img) => (img.currentSrc || img.src).includes("bg_counter.webp"))))) {
    throw new Error("order scene did not use the café counter");
  }
  await page.getByRole("button", { name: "Honey matcha", exact: true }).click();
  await page.getByRole("button", { name: "Next order", exact: true }).click();
  await page.getByRole("button", { name: "Cinnamon chai", exact: true }).click();
  await page.getByRole("button", { name: "Next order", exact: true }).click();
  await page.getByRole("button", { name: "Black coffee", exact: true }).click();
  await page.getByRole("button", { name: "Finish the orders", exact: true }).click();
  await page.getByText("Pay for the shift is $54.").waitFor();
  await page.getByRole("button", { name: "Clock out", exact: true }).click();
  await page.getByText("$72").waitFor();
  await page.getByText("Tue · Sep 2 · Morning").waitFor();

  await openPhone();
  await page.getByRole("button", { name: /Messages/ }).click();
  await page.getByRole("button", { name: /Marlowe/ }).click();
  await page.getByText("you did fine on the bar").waitFor();
  await page.getByRole("button", { name: "I ate it. Thank you.", exact: true }).click();
  await page.getByText("that one was never going in the case").waitFor();
  await page.screenshot({ path: `${shots}/screenshot_story_phone.png` });
  await page.getByRole("button", { name: "Close", exact: true }).click();

  await goHome();
  await restOnce();
  await restOnce();
  await page.getByText("Tue · Sep 2 · Afternoon").waitFor();
  await page.getByRole("button", { name: "Go out", exact: true }).click();
  await page.screenshot({ path: `${shots}/screenshot_story_map.png` });
  await page.getByRole("button", { name: /City Library/ }).click();
  await page.getByRole("button", { name: /Stop in/ }).click();
  await page.getByText("I was hoping the door was you.").waitFor();
  if (!(await page.evaluate(() => [...document.images].some((img) => img.alt.includes("Wren the owl"))))) {
    throw new Error("Wren sprite missing at the library");
  }
  await page.getByRole("button", { name: "Head back", exact: true }).click();
  await openPhone();
  await page.getByRole("button", { name: /Messages/ }).click();
  await page.getByRole("button", { name: /Wren/ }).click();
  await page.getByRole("button", { name: "What are you reading?", exact: true }).click();
  await page.getByText("a letter from 1911").waitFor();
  await page.getByRole("button", { name: "Close", exact: true }).click();

  await goHome();
  for (let i = 0; i < 12; i++) await restOnce();
  await page.getByText("Thu · Sep 4 · Evening").waitFor();
  await page.getByRole("button", { name: "Go out", exact: true }).click();
  await page.getByRole("button", { name: /Lantern Room/ }).click();
  await page.getByRole("button", { name: /Stop in/ }).click();
  await page.getByText("Sit where I can find you after.").waitFor();
  if (!(await page.evaluate(() => [...document.images].some((img) => img.alt.includes("Saoirse the fox"))))) {
    throw new Error("Saoirse sprite missing");
  }
  await page.getByRole("button", { name: "Head back", exact: true }).click();
  await openPhone();
  await page.getByRole("button", { name: /Messages/ }).click();
  await page.getByRole("button", { name: /Saoirse/ }).click();
  await page.getByRole("button", { name: "Play the quiet one for me next time.", exact: true }).click();
  await page.getByText("I'll save it.").waitFor();
  await page.getByRole("button", { name: "Close", exact: true }).click();

  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Story Mode", exact: true }).click();
  await page.getByRole("button", { name: /Continue/ }).click();
  await page.getByText("Thu · Sep 4 · Night").waitFor();
  const after = await page.evaluate(() => localStorage.getItem("cozy-cup-cafe.v1"));
  if (after !== chapterBefore) throw new Error("Story mode changed the chapter save");

  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await page.getByRole("button", { name: "Back to title", exact: true }).click();
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await page.getByRole("heading", { name: "Who's joining you today?" }).waitFor();

  if (pageErrors.length) throw new Error(pageErrors.join("\n"));
  console.log("STORY PHASE 2 PLAYTEST OK");
} catch (err) {
  await page.screenshot({ path: "/tmp/story-phase2-failure.png" }).catch(() => {});
  console.error(err);
  process.exitCode = 1;
} finally {
  await browser.close();
}
