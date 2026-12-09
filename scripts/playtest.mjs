import { readFileSync } from "node:fs";
import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:4173/cozy-cup-cafe/";
const routes = JSON.parse(readFileSync(new URL("./best-lines.json", import.meta.url), "utf8"));
const shots = process.env.SHOTS ?? "/opt/cursor/artifacts";

function hashString(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function encodeLegacy(obj) {
  const json = JSON.stringify(obj);
  const payload = Buffer.from(json, "utf8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  const sum = hashString(`CC1|${payload}`).toString(36).padStart(7, "0");
  return `CC1.${payload}.${sum}`;
}

const legacyCode = encodeLegacy({
  u: ["wren"],
  n: ["wren"],
  a: [],
  f: [],
  l: { wren: "planetarium" },
  r: {
    wren: {
      a: { p: [0, 0, 0, 0, -1, 0, 0, 0], d: "matcha|honey", h: 16 },
      b: { p: [0, 0, 0, 0, 0, 0, 0, 0], h: 14 },
    },
  },
});

async function names(page) {
  return page.locator("button").evaluateAll((els) =>
    els.filter((el) => el.offsetParent !== null).map((el) => (el.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean),
  );
}

async function dismissToast(page) {
  const toast = page.getByRole("button", { name: /Achievement/i });
  if (await toast.isVisible().catch(() => false)) {
    await toast.click();
    await page.waitForTimeout(80);
  }
}

async function skip(page) {
  await dismissToast(page);
  await page.mouse.click(195, 300);
  await page.waitForTimeout(420);
}

async function waitForButton(page, name, ms = 25000, nudge = true) {
  const btn = page.getByRole("button", { name, exact: true });
  const start = Date.now();
  while (Date.now() - start < ms) {
    await dismissToast(page);
    if (await btn.isVisible().catch(() => false)) return btn;
    const cont = page.getByRole("button", { name: "Continue", exact: true });
    if (nudge && name !== "Continue" && (await cont.isVisible().catch(() => false))) {
      await cont.click();
      await page.waitForTimeout(200);
      continue;
    }
    // Chapter 2 advances on its own timers. Clicking a bubble hearts it and
    // restarts those timers, so a texting wait just polls.
    if (nudge) await page.mouse.click(195, 300);
    await page.waitForTimeout(nudge ? 280 : 200);
  }
  const visible = await names(page);
  throw new Error(`Timed out waiting for “${name}”. Visible buttons: ${visible.join(" | ")}`);
}

async function noHorizontalScroll(page, label) {
  const box = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
  }));
  if (box.sw > box.cw + 1) {
    throw new Error(`${label}: horizontal scroll ${box.sw} > ${box.cw}`);
  }
}

async function playDated(page, steps, drink) {
  for (const step of steps) {
    if (step == null) {
      await waitForButton(page, drink[0]);
      await page.getByRole("button", { name: drink[0], exact: true }).click();
      await page.getByRole("button", { name: drink[1], exact: true }).click();
      await page.getByRole("button", { name: "Serve the drink", exact: true }).click();
      continue;
    }
    const btn = await waitForButton(page, step);
    await btn.click();
  }
}

async function playCharacter(page, name, { shotDate }) {
  const route1 = routes.ch1[name];
  const route2 = routes.ch2[name];
  const route3 = routes.ch3[name];
  console.log(`\n=== ${name} ===`);
  const row = page.getByRole("button", { name: `${name}'s chapters` }).locator("..");
  await row.getByRole("button", { name: "Start", exact: true }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).waitFor({ timeout: 8000 }).catch(() => {});
  if (shotDate) {
    await skip(page);
    await page.screenshot({ path: `${shots}/screenshot_date_iphone.png` });
    const imgs = await page.evaluate(() =>
      [...document.images].map((img) => ({ src: img.currentSrc || img.src, w: img.naturalWidth, h: img.naturalHeight })),
    );
    const dead = imgs.filter((img) => img.w === 0);
    if (dead.length) throw new Error(`Broken images: ${dead.map((d) => d.src).join(", ")}`);
    console.log("date images", imgs.map((i) => `${i.w}x${i.h}`).join(", "));
  }
  await playDated(page, route1.steps, route1.drink);
  await (await waitForButton(page, "See how the date ends")).click();
  await (await waitForButton(page, "Continue Story")).click();
  console.log(`${name} chapter 1 done`);

  for (const choice of route2.choices) {
    await (await waitForButton(page, choice, 45000, false)).click();
  }
  await (await waitForButton(page, route2.place, 45000, false)).click();
  await (await waitForButton(page, "See how it went", 45000, false)).click();
  await (await waitForButton(page, "Continue Story")).click();
  console.log(`${name} chapter 2 done`);

  await playDated(page, route3.choices, null);
  await (await waitForButton(page, "See how the night ends")).click();
  await (await waitForButton(page, "Lean in and kiss her", 20000)).click();
  await page.getByText(route3.ending, { exact: true }).waitFor({ timeout: 10000 });
  await (await waitForButton(page, "Back to Dates", 15000));
  await page.getByText("10 / 10 hearts").waitFor({ timeout: 8000 });
  console.log(`${name} chapter 3 ending: ${route3.ending}`);
}

async function openSave(page) {
  if (await page.getByRole("button", { name: "Settings", exact: true }).isVisible().catch(() => false)) {
    await page.getByRole("button", { name: "Settings", exact: true }).click();
  }
  await page.getByRole("button", { name: "Save Code", exact: true }).click();
}

async function loadCode(page, code) {
  await openSave(page);
  await page.locator("#load-code-field").fill(code);
  await page.getByRole("button", { name: "Load", exact: true }).click();
  await page.getByText("Save loaded. Your progress is back.").waitFor({ timeout: 8000 });
}

async function resetProgress(page) {
  if (!(await page.getByRole("button", { name: "Reset progress", exact: true }).isVisible().catch(() => false))) {
    if (await page.getByRole("button", { name: /Title/ }).isVisible().catch(() => false)) {
      await page.getByRole("button", { name: /Title/ }).click();
    }
    await page.getByRole("button", { name: "Settings", exact: true }).click();
  }
  await page.getByRole("button", { name: "Reset progress", exact: true }).click();
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await page.getByRole("button", { name: "Play", exact: true }).waitFor({ timeout: 8000 });
}

const browser = await chromium.launch({ headless: true });
const pageErrors = [];
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  colorScheme: "light",
  reducedMotion: "reduce",
  userAgent:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1",
});
const page = await context.newPage();
page.setDefaultTimeout(20000);
page.on("pageerror", (err) => pageErrors.push(String(err)));

try {
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Play", exact: true }).waitFor();
  await noHorizontalScroll(page, "title");
  await page.screenshot({ path: `${shots}/screenshot_title_iphone.png` });
  console.log("title ok");

  await page.getByRole("button", { name: "Settings", exact: true }).click();
  const dark = page.getByRole("button", { name: "Dark", exact: true });
  await dark.click();
  if ((await dark.getAttribute("aria-pressed")) !== "true") throw new Error("Dark toggle did not stick");
  await page.screenshot({ path: `${shots}/screenshot_settings_dark_iphone.png` });
  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  if ((await page.getByRole("button", { name: "Dark", exact: true }).getAttribute("aria-pressed")) !== "true") {
    throw new Error("Dark mode did not survive reload");
  }
  await page.getByRole("button", { name: "Light", exact: true }).click();
  await page.getByRole("button", { name: "Back", exact: true }).click();
  console.log("theme persistence ok");

  await page.getByRole("button", { name: "Play", exact: true }).click();
  await page.getByRole("heading", { name: "Who's joining you today?" }).waitFor();
  await noHorizontalScroll(page, "select");

  await playCharacter(page, "Wren", { shotDate: true });
  await noHorizontalScroll(page, "wren ending");
  await page.screenshot({ path: `${shots}/screenshot_wren_ending_iphone.png` });
  await page.getByRole("button", { name: "Back to Dates", exact: true }).click();

  await playCharacter(page, "Marlowe", { shotDate: false });
  await page.getByRole("button", { name: "Back to Dates", exact: true }).click();

  await playCharacter(page, "Saoirse", { shotDate: false });
  const beach = await page.evaluate(() =>
    [...document.images]
      .filter((img) => /bg_beach_/.test(img.currentSrc || img.src))
      .map((img) => ({ src: img.currentSrc || img.src, w: img.naturalWidth })),
  );
  console.log("beach", beach);
  if (!beach.some((img) => img.w >= 1000)) throw new Error(`Beach art was not the large original: ${JSON.stringify(beach)}`);
  await noHorizontalScroll(page, "saoirse ending");
  const exported = await page.locator("#save-code-field").inputValue();
  if (!/^CC1\.[A-Za-z0-9_-]+\.[0-9a-z]+$/.test(exported)) throw new Error(`Bad save code: ${exported.slice(0, 40)}`);
  console.log("exported", exported.slice(0, 24), "...", exported.length, "chars");
  await page.screenshot({ path: `${shots}/screenshot_saoirse_ending_iphone.png` });
  await page.getByRole("button", { name: "Back to Dates", exact: true }).click();
  await page.getByRole("button", { name: /Title/ }).click();

  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await page.getByRole("button", { name: "Saoirse's chapters" }).click();
  await page.getByText("Unlocked · Played").nth(2).waitFor({ timeout: 8000 });
  console.log("localStorage kept Saoirse's chapters");
  await page.getByRole("button", { name: /Back/ }).first().click();
  await page.getByRole("button", { name: /Title/ }).click();

  await resetProgress(page);
  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await page.getByRole("button", { name: "Wren's chapters" }).click();
  if (await page.getByText("Unlocked · Played").count()) throw new Error("Reset did not clear progress");
  await page.getByRole("button", { name: /Back/ }).first().click();
  await page.getByRole("button", { name: /Title/ }).click();

  await loadCode(page, legacyCode);
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await page.getByRole("button", { name: "Wren's chapters" }).click();
  await page.getByText("Chapter 3: Your First Date").waitFor();
  const played = await page.getByText("Unlocked · Played").count();
  if (played < 2) throw new Error(`Legacy code did not restore chapters (played pills: ${played})`);
  if ((await page.getByText("Play ›").count()) < 1) throw new Error("Legacy code did not leave Chapter 3 playable");
  console.log("legacy save code loaded");
  await page.getByRole("button", { name: /Back/ }).first().click();
  await page.getByRole("button", { name: /Title/ }).click();

  await resetProgress(page);
  await loadCode(page, exported);
  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Play", exact: true }).click();
  for (const name of ["Wren", "Marlowe", "Saoirse"]) {
    await page.getByRole("button", { name: `${name}'s chapters` }).click();
    const count = await page.getByText("Unlocked · Played").count();
    if (count < 3) throw new Error(`${name} import kept only ${count} played chapters`);
    await page.getByRole("button", { name: /Back/ }).first().click();
  }
  console.log("exported code reloaded for all three");

  if (pageErrors.length) throw new Error(`Page errors:\n${pageErrors.join("\n")}`);
  console.log("\nPLAYTEST OK");
} catch (err) {
  await page.screenshot({ path: "/tmp/screenshot_playtest_failure.png" }).catch(() => {});
  console.error(err);
  console.error("page errors", pageErrors);
  process.exitCode = 1;
} finally {
  await browser.close();
}
