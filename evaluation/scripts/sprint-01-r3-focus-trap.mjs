import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/sprint-01-r3";
const browser = await chromium.launch();
try {
const R = {};
const names = ["January", "February", "March", "April"];
const temp = (page, i) => page.getByRole("textbox", { name: `${names[i]} outdoor temperature in degrees Celsius`, exact: true });
const snap = (page) => page.evaluate(() => ({ fields: [...document.querySelectorAll(".climate-month")].map((m) => [...m.querySelectorAll("input")].map((x) => x.value + (x.getAttribute("aria-invalid") ? "!" : "")).join("/")), focus: document.activeElement?.getAttribute("aria-label"), errors: [...document.querySelectorAll(".climate-field-error")].map((e) => e.innerText), tag: document.querySelector(".climate-field .example-tag")?.innerText, subline: document.querySelector(".verdict-subline")?.innerText }));
for (const [vp, device] of [[1366, false], [390, true]]) {
  const ctx = await browser.newContext({ viewport: { width: vp, height: 800 }, deviceScaleFactor: 2, hasTouch: device, isMobile: device });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: "load" });
  await page.getByRole("button", { name: /customise monthly weather/i }).first().click();
  await page.getByRole("button", { name: /check this wall/i }).first().click(); await page.waitForTimeout(400);
  const S = [];
  S.push({ step: "start", ...(await snap(page)) });
  await temp(page, 0).click(); await temp(page, 0).press("Control+a"); await temp(page, 0).pressSequentially("-31"); await temp(page, 0).press("Tab"); await page.waitForTimeout(200);
  S.push({ step: "Jan typed -31, Tab", ...(await snap(page)) });
  const clickTarget = device ? page.tap : page.click;
  if (device) await temp(page, 1).tap(); else await temp(page, 1).click();
  await page.waitForTimeout(200);
  S.push({ step: "user clicks February temperature", ...(await snap(page)) });
  await page.keyboard.type("10"); await page.waitForTimeout(150);
  S.push({ step: "user types 10 (meant for February)", ...(await snap(page)) });
  await page.keyboard.press("Tab"); await page.waitForTimeout(300);
  S.push({ step: "Tab", ...(await snap(page)) });
  if (device) await temp(page, 2).tap(); else await temp(page, 2).click();
  await page.waitForTimeout(200);
  await page.keyboard.type("7"); await page.keyboard.press("Tab"); await page.waitForTimeout(300);
  S.push({ step: "user clicks March, types 7, Tab", ...(await snap(page)) });
  await page.locator("#climate-editor").screenshot({ path: `${OUT}/climate-e1-focus-trap-${vp}-2x.png` });
  R[vp] = S;
  await ctx.close();
}
fs.writeFileSync(`${OUT}/climate-e1-focus-trap.json`, JSON.stringify(R, null, 2));
console.log(JSON.stringify(R, null, 1));
} finally {
  await browser.close();
}
