// Sprint-01 round 2: Tab out of an invalid field and type into the next field straight away (fast sequence, repeated).
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const R = [];
const browser = await chromium.launch();
try {
for (const mode of ["keyboard", "click-next", "click-other-month", "back-to-back"]) {
  for (let rep = 0; rep < 2; rep++) {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
    const page = await ctx.newPage();
    await page.goto(URL, { waitUntil: "load" });
    await page.locator(".layer-table select").first().waitFor();
    const act = () => page.evaluate(() => { const a = document.activeElement; return (a.getAttribute("aria-label") || a.innerText || a.tagName).replace(/\s+/g, " ").trim().slice(0, 44); });
    const vals = () => page.evaluate(() => { const i = [...document.querySelectorAll(".climate-month input")]; const o = {}; i.slice(0, 6).forEach((x, k) => (o[k] = x.value)); return o; });
    await page.getByRole("button", { name: /customise monthly weather/i }).first().click();
    const loc = (n) => page.locator(".climate-month").nth(n).locator("input").first();
    const rec = { mode, rep };
    const janT = loc(0), janH = page.locator(".climate-month").nth(0).locator("input").nth(1), febT = loc(1);
    if (mode === "back-to-back") {
      await janT.click(); await janT.press("Control+a"); await janT.pressSequentially("-5"); await janT.press("Tab");
      await janH.click(); await janH.press("Control+a"); await janH.pressSequentially("abc"); await janH.press("Tab");
      const s = []; for (const ms of [50, 300, 1000]) { await page.waitForTimeout(ms); s.push({ at: ms, focus: await act() }); } rec.focusSeries = s;
      await page.keyboard.type("10"); await page.waitForTimeout(400); rec.afterType = { focus: await act(), vals: await vals() };
    } else {
      await janH.click(); await janH.press("Control+a"); await janH.pressSequentially("abc"); await janH.press("Tab");
      if (mode === "keyboard") { await page.keyboard.type("10"); await page.waitForTimeout(400); rec.afterType = { focus: await act(), vals: await vals() }; }
      if (mode === "click-next") { await febT.click(); await page.keyboard.type("10"); await page.waitForTimeout(400); rec.afterType = { focus: await act(), vals: await vals() }; }
      if (mode === "click-other-month") { const junT = loc(5); await junT.click(); await page.keyboard.type("10"); await page.waitForTimeout(400); rec.afterType = { focus: await act(), vals: await vals() }; }
      rec.later = []; for (const ms of [300, 1500]) { await page.waitForTimeout(ms); rec.later.push({ at: ms, focus: await act() }); }
    }
    rec.invalid = await page.locator(".climate-month input[aria-invalid=true]").count();
    R.push(rec); await ctx.close();
  }
}
fs.writeFileSync("evidence/eval/sprint-01-r3/fast-sequence.json", JSON.stringify(R, null, 2));
console.log(JSON.stringify(R, null, 1));
} finally {
  await browser.close();
}
