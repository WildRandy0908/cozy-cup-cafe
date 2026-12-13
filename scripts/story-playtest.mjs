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

try {
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await page.getByRole("heading", { name: "Who's joining you today?" }).waitFor();
  await page.getByRole("button", { name: /Title/ }).click();
  await page.getByRole("button", { name: "Story Mode", exact: true }).waitFor();
  await noXScroll("title");
  await page.screenshot({ path: `${shots}/screenshot_story_title.png` });

  const chapterBefore = await page.evaluate(() => localStorage.getItem("cozy-cup-cafe.v1"));
  if (!chapterBefore) throw new Error("Chapter save was not created on the title screen");

  await page.getByRole("button", { name: "Story Mode", exact: true }).click();
  await page.getByRole("button", { name: "New story", exact: true }).click();
  await page.getByRole("textbox", { name: "Name" }).fill("Alex");
  await page.getByRole("button", { name: "they/them", exact: true }).click();
  await page.getByRole("button", { name: "Begin the season", exact: true }).click();

  await page.getByText("They are on the bar at the Cozy Cup.").waitFor();
  await page.getByText("Mon · Sep 1 · Morning").waitFor();
  await page.getByText("$18").waitFor();
  await noXScroll("bedroom");
  await page.screenshot({ path: `${shots}/screenshot_story_bedroom.png` });

  await page.getByRole("button", { name: /^Phone/ }).click();
  await page.getByRole("dialog", { name: "Phone" }).getByText("Coming soon.").waitFor();
  await page.getByRole("dialog", { name: "Phone" }).getByText("Marlowe").waitFor();
  await page.getByRole("button", { name: "Close", exact: true }).click();

  await page.getByRole("button", { name: /^Door/ }).click();
  await page.getByRole("heading", { name: "City" }).waitFor();
  if (await page.getByText(/bakery/i).count()) throw new Error("A bakery is on the story map");
  await page.getByRole("button", { name: /North Orchard/ }).waitFor();
  await noXScroll("map");
  await page.screenshot({ path: `${shots}/screenshot_story_map.png` });

  await page.getByRole("button", { name: /Riverside Park/ }).click();
  await page.getByRole("button", { name: /Stop in/ }).click();
  await page.getByRole("heading", { name: "Riverside Park" }).waitFor();
  await page.getByRole("button", { name: "Head back", exact: true }).click();
  await page.getByText("Mon · Sep 1 · Afternoon").waitFor();

  await page.getByRole("button", { name: /Your apartment/ }).click();
  await page.getByRole("button", { name: "Go home", exact: true }).click();
  await page.getByRole("button", { name: /^Bed/ }).click();
  await page.getByText("Mon · Sep 1 · Evening").waitFor();
  await page.getByRole("button", { name: /^Bed/ }).click();
  await page.getByText("Mon · Sep 1 · Night").waitFor();
  await page.getByRole("button", { name: /^Bed/ }).click();
  await page.getByText("Tue · Sep 2 · Morning").waitFor();

  await page.getByRole("button", { name: /^Door/ }).click();
  await page.getByRole("button", { name: /Cozy Cup Café/ }).click();
  await page.getByRole("button", { name: "Work the morning shift", exact: true }).click();
  await page.getByText("You're on bar. I'll stay on the ovens.").waitFor();
  await page.screenshot({ path: `${shots}/screenshot_story_shift.png` });
  await page.getByRole("button", { name: "Open the bar", exact: true }).click();
  await page.getByRole("button", { name: "Honey matcha", exact: true }).click();
  await page.getByRole("button", { name: "Next order", exact: true }).click();
  await page.getByRole("button", { name: "Cinnamon chai", exact: true }).click();
  await page.getByRole("button", { name: "Next order", exact: true }).click();
  await page.getByRole("button", { name: "Black coffee", exact: true }).click();
  await page.getByRole("button", { name: "Finish the orders", exact: true }).click();
  await page.getByText("You got 3 of 3 orders right. Pay for the shift is $54.").waitFor();
  await page.getByRole("button", { name: "Clock out", exact: true }).click();
  await page.getByText("Tue · Sep 2 · Afternoon").waitFor();
  await page.getByText("$72").waitFor();

  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Story Mode", exact: true }).click();
  await page.getByRole("button", { name: /Continue/ }).click();
  await page.getByText("Tue · Sep 2 · Afternoon").waitFor();
  await page.getByText("$72").waitFor();
  await page.getByRole("button", { name: /Riverside Park/ }).click();
  await page.getByText("Known").waitFor();

  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await page.getByRole("button", { name: "Save to slot 1", exact: true }).click();
  await page.getByText("Saved to slot 1.").waitFor();
  const saved = await page.evaluate(() => {
    const story = JSON.parse(localStorage.getItem("cozy-cup-cafe.story.v1") || "{}");
    const chapter = localStorage.getItem("cozy-cup-cafe.v1");
    return {
      storyMoney: story.slots?.slot1?.money,
      storySlot: story.slots?.slot1?.slot,
      chapter,
    };
  });
  if (saved.storyMoney !== 72 || saved.storySlot !== "afternoon") {
    throw new Error(`Slot save mismatch ${JSON.stringify(saved)}`);
  }
  if (saved.chapter !== chapterBefore) throw new Error("Story mode changed the chapter save");

  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await page.getByRole("button", { name: "Back to title", exact: true }).click();
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await page.getByRole("heading", { name: "Who's joining you today?" }).waitFor();

  await page.evaluate(() => {
    const story = JSON.parse(localStorage.getItem("cozy-cup-cafe.story.v1") || "{}");
    story.autosave = {
      ...story.autosave,
      month: 12,
      day: 31,
      slot: "evening",
      screen: "bedroom",
      placeId: undefined,
      shift: undefined,
    };
    localStorage.setItem("cozy-cup-cafe.story.v1", JSON.stringify(story));
  });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Story Mode", exact: true }).click();
  await page.getByRole("button", { name: /Continue/ }).click();
  await page.getByText("Wed · Dec 31 · Evening").waitFor();
  await page.getByRole("button", { name: /^Bed/ }).click();
  await page.getByRole("heading", { name: "December 31, night" }).waitFor();
  await page.getByText("They are off the schedule").waitFor();

  if (pageErrors.length) throw new Error(pageErrors.join("\n"));
  console.log("STORY PLAYTEST OK");
} catch (err) {
  await page.screenshot({ path: "/tmp/story-playtest-failure.png" }).catch(() => {});
  console.error(err);
  process.exitCode = 1;
} finally {
  await browser.close();
}
