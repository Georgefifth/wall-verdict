import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/slice-r2";
const p = (n) => `${OUT}/edge-${n}.png`;
const R = {};
const log = (k, v) => { R[k] = v; console.log(`== ${k}: ` + (typeof v === "string" ? v : JSON.stringify(v))); };
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
const page = await ctx.newPage();
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));
const fresh = async () => { await page.goto(URL, { waitUntil: "load" }); await page.waitForTimeout(200); };
const thick = (i) => page.locator(".layer-table input").nth(i);
const check = () => page.getByRole("button", { name: /check this wall/i }).first();
const after = () => page.evaluate(() => {
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const msgs = [...document.querySelectorAll("[role=alert],[role=status],[aria-live],[class*=error],[class*=invalid],[class*=message],[class*=hint],[class*=warn]")].filter(vis).map((e) => `${e.tagName}.${e.className} :: ${e.innerText.replace(/\s+/g, " ").trim()}`);
  const ae = document.activeElement;
  return {
    messages: [...new Set(msgs)],
    alertText: [...document.querySelectorAll("[role=alert]")].filter(vis).map((e) => e.innerText.replace(/\s+/g, " ").trim()),
    focused: ae ? `${ae.tagName} name="${ae.getAttribute("aria-label") || ae.innerText?.trim().slice(0, 40)}" value="${ae.value ?? ""}"` : null,
    activeInvalid: ae ? (ae.getAttribute("aria-invalid") + " " + ae.className) : null,
    inputs: [...document.querySelectorAll(".layer-table input")].map((i) => `${i.value}|${i.getAttribute("aria-invalid")}|${i.getAttribute("aria-describedby") || ""}`),
    cond: [...document.querySelectorAll(".conditions-row input")].map((i) => `${i.value}|${i.getAttribute("aria-invalid")}|${i.getAttribute("aria-describedby") || ""}`),
    verdict: document.querySelector(".verdict-sentence")?.innerText ?? null,
    placeholder: /Your answer will appear here/.test(document.body.innerText),
    scrollY: Math.round(scrollY),
    describedBy: ae?.getAttribute("aria-describedby") ? document.getElementById(ae.getAttribute("aria-describedby"))?.innerText : null,
  };
});
const shot = async (n, loc) => { await page.waitForTimeout(200); if (loc) { await loc.scrollIntoViewIfNeeded(); await loc.screenshot({ path: p(n) }).catch(() => page.screenshot({ path: p(n) })); } else await page.screenshot({ path: p(n) }); };

// ---------- E1 blank / 0 / range / total ----------
await fresh();
await thick(1).fill("");
await check().click(); await page.waitForTimeout(250);
log("E1 blank", await after());
await shot("01-blank-thickness", page.locator(".layer-table"));
await thick(1).fill("0");
await check().click(); await page.waitForTimeout(250);
log("E1 zero", await after());
await thick(1).fill("401");
await check().click(); await page.waitForTimeout(250);
log("E1 401", await after());
await shot("02-401-thickness", page.locator(".layer-table"));
await thick(1).fill("4000");
await check().click(); await page.waitForTimeout(250);
log("E1 4000", await after());
await thick(1).fill("-5");
await check().click(); await page.waitForTimeout(250);
log("E1 -5", await after());
await thick(1).fill("60");
// total over 1000
await thick(0).fill("400"); await thick(2).fill("545");
await check().click(); await page.waitForTimeout(250);
log("E1 total 1005", await after());
await shot("03-total-over-1000", page.locator(".layer-table"));
// non-numeric
await thick(0).fill("275"); await thick(1).fill("60"); await thick(2).fill("12.5");
await thick(1).focus(); await page.keyboard.press("Control+A"); await page.keyboard.type("abc");
await check().click(); await page.waitForTimeout(250);
log("E1 non-numeric", await after());
// after bad input, does a valid re-check work and did other input survive?
await thick(1).fill("60");
await check().click(); await page.waitForTimeout(400);
log("E1 recovers", await after());
await fresh();
// valid solve first, then bad input: is the stale verdict clearly marked?
await check().click(); await page.waitForTimeout(300);
await thick(1).fill("0");
await check().click(); await page.waitForTimeout(300);
log("E1 bad input after a solved verdict", await after());
await shot("04-bad-after-solved");

// ---------- E2 humidity / temperature out of range ----------
await fresh();
const rh = page.locator(".conditions-row input").nth(1);
const temp = page.locator(".conditions-row input").nth(0);
await rh.fill("95");
await check().click(); await page.waitForTimeout(250);
log("E2 RH 95", await after());
await shot("05-rh-95", page.locator(".verdict-band"));
await rh.fill("120"); await check().click(); await page.waitForTimeout(250);
log("E2 RH 120", (await after()).messages);
await rh.fill("91"); await check().click(); await page.waitForTimeout(250);
log("E2 RH 91", (await after()).messages);
await rh.fill("90"); await check().click(); await page.waitForTimeout(250);
log("E2 RH 90", (await after()).messages);
await rh.fill("55");
await temp.fill("-60"); await check().click(); await page.waitForTimeout(250);
log("E2 temp -60", (await after()).messages);
await temp.fill("500"); await check().click(); await page.waitForTimeout(250);
log("E2 temp 500", (await after()).messages);
await temp.fill("20");
await temp.fill(""); await check().click(); await page.waitForTimeout(250);
log("E2 temp blank", (await after()).messages);

// ---------- E4 one layer ----------
await fresh();
await page.getByRole("button", { name: /^Remove layer 3/ }).click();
await page.getByRole("button", { name: /^Remove layer 2/ }).click();
await page.waitForTimeout(200);
await check().click(); await page.waitForTimeout(250);
log("E4 one layer", await after());
await shot("06-one-layer", page.locator("#wall-form"));
const ex = page.getByRole("button", { name: /load the example wall/i }).first();
log("E4 example button", { visible: await ex.isVisible(), enabled: await ex.isEnabled() });
// remove every layer
await page.getByRole("button", { name: /^Remove layer 1/ }).click();
await page.waitForTimeout(200);
log("E0 no layers", await after());
await shot("07-zero-layers", page.locator("#wall-form"));
log("E0 drawing", await page.locator(".drawing-holder").innerText());
await page.getByRole("button", { name: /load the example wall/i }).first().click();
await page.waitForTimeout(200);
log("E4 after load example", (await after()).inputs);

// ---------- double click / Enter ----------
await fresh();
await check().dblclick(); await page.waitForTimeout(400);
log("dblclick", await after());
await fresh();
await thick(1).focus(); await thick(1).press("Enter"); await page.waitForTimeout(400);
log("Enter in thickness", (await after()).verdict);

// ---------- long name ----------
await fresh();
await page.locator(".wall-name").fill("W".repeat(300));
await page.waitForTimeout(200);
log("long name overflow", await page.evaluate(() => ({ overflowX: document.documentElement.scrollWidth > innerWidth, sw: document.documentElement.scrollWidth, w: document.querySelector(".wall-name").getBoundingClientRect().width })));
await page.screenshot({ path: p("08-long-name") });

// ---------- E3 picker options vs sources ----------
const opts = await page.locator(".layer-table select").first().locator("option").allInnerTexts();
const srcRows = await page.locator(".sources-table tr").evaluateAll((trs) => trs.map((t) => t.innerText.replace(/\s+/g, " ").slice(0, 140)));
const stmt = await page.evaluate(() => /Only materials with a published source are offered in the picker/.test(document.body.innerText));
log("E3 picker", { count: opts.length, options: opts, sourceRowsOnLanding: srcRows, statement: stmt });
// select each option in row 1 and read lambda/mu/source for it
const rows = [];
const original = await page.locator(".layer-table select").first().inputValue();
for (const o of opts.slice(1)) {
  await page.locator(".layer-table select").first().selectOption({ index: opts.indexOf(o) });
  await page.waitForTimeout(60);
  rows.push((await page.locator(".layer-table").innerText()).split("\n").slice(0, 7).join(" | ").slice(0, 330));
}
log("E3 per-option rows", rows);
await page.locator(".layer-table select").first().selectOption(original);
const srcAll = await page.evaluate(() => [...document.querySelectorAll(".sources-table tr")].map((t) => ({ name: t.children[0]?.innerText.replace(/\s+/g, " "), l: t.children[1]?.innerText, mu: t.children[2]?.innerText, link: t.querySelector("a")?.getAttribute("href") })));
log("E3 sources table all", srcAll);

// ---------- reload / back ----------
await fresh();
await thick(0).fill("215");
await check().click(); await page.waitForTimeout(300);
await page.reload({ waitUntil: "load" }); await page.waitForTimeout(300);
log("after reload thickness", await page.locator(".layer-table input").first().inputValue());
fs.writeFileSync(`${OUT}/edge-results.json`, JSON.stringify({ R, errors }, null, 2));
await browser.close();
