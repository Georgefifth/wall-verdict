// Final round 1: follow-up probes for the NaN lead, clipboard fallback, 95 % RH, one-layer message, slow network.
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = "https://stem-for-tomorrow.vercel.app";
const OUT = "evidence/eval/final-r1";
const R = {};
const browser = await chromium.launch();
const open = async (w, h) => { const ctx = await browser.newContext({ viewport: { width: w, height: h } }); const page = await ctx.newPage(); await page.goto(URL, { waitUntil: "load" }); await page.locator(".layer-table select").first().waitFor(); await page.evaluate(() => document.fonts.ready); return { ctx, page }; };
const bad = (page) => page.evaluate(() => { const t = document.body.innerText; return t.split("\n").filter((l) => /NaN|undefined|Infinity/.test(l)).slice(0, 10); });
const setThick = async (page, idx, val) => { const f = page.locator(".layer-thickness").nth(idx); await f.click(); await f.press("Control+a"); if (val !== "") await f.pressSequentially(val); await f.press("Tab"); await page.waitForTimeout(400); };
try {
  // ---------- A. NaN: minimal reproductions ----------
  R.nan = {};
  const variants = [
    ["layer1-text-then-add-layer", async (p) => { await setThick(p, 0, "Test"); }],
    ["layer3-text-then-add-layer", async (p) => { await setThick(p, 2, "Test"); }],
    ["layer1-blank-then-add-layer", async (p) => { await setThick(p, 0, ""); }],
    ["layer1-zero-then-add-layer", async (p) => { await setThick(p, 0, "0"); }],
  ];
  for (const [name, setup] of variants) {
    const { ctx, page } = await open(1366, 625);
    await setup(page);
    const before = await bad(page);
    await page.getByRole("button", { name: /add a layer/i }).click();
    await page.waitForTimeout(600);
    const afterAdd = await bad(page);
    const row = await page.evaluate(() => { const rows = [...document.querySelectorAll("tr, li")].filter((r) => /NaN/.test(r.innerText)); return rows.map((r) => r.innerText.replace(/\s+/g, " ").trim().slice(0, 200)); });
    await page.getByRole("button", { name: /check this wall/i }).first().click();
    await page.waitForTimeout(600);
    const afterCheck = await bad(page);
    const verdict = await page.locator(".verdict-sentence").count() ? await page.locator(".verdict-sentence").innerText() : null;
    const errText = await page.evaluate(() => [...document.querySelectorAll("[role=alert], .field-error, [class*=error], [class*=invalid]")].filter((e) => e instanceof HTMLElement && e.offsetParent !== null).map((e) => e.innerText.trim()).filter(Boolean).slice(0, 4));
    if (name === "layer1-text-then-add-layer") { await page.screenshot({ path: `${OUT}/nan-layer1-text-add-layer-1366x625.png` }); const src = page.locator("#materials-h"); await src.scrollIntoViewIfNeeded(); await page.screenshot({ path: `${OUT}/nan-sources-table-1366x625.png` }); }
    R.nan[name] = { before, afterAdd, nanRows: row, afterCheck, verdict: verdict && verdict.slice(0, 60), errText };
    await ctx.close();
  }
  // correct the value: does NaN disappear?
  {
    const { ctx, page } = await open(1366, 625);
    await setThick(page, 0, "Test");
    await page.getByRole("button", { name: /add a layer/i }).click(); await page.waitForTimeout(500);
    const withBad = await bad(page);
    await setThick(page, 0, "275");
    R.nan.afterCorrecting = { withBad, afterFix: await bad(page) };
    await ctx.close();
  }
  // mobile: the explore sequence (layer 3 "Test", double-click Add a layer)
  {
    const { ctx, page } = await open(390, 760);
    await setThick(page, 2, "Test");
    const before = await bad(page);
    await page.getByRole("button", { name: /add a layer/i }).dblclick(); await page.waitForTimeout(600);
    R.nan.mobileLayer3AddLayer = { before, after: await bad(page) };
    const el = page.locator("#materials-h"); await el.scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${OUT}/nan-sources-table-390x760.png` });
    await ctx.close();
  }

  // ---------- B. Clipboard blocked: does the status tell the truth? ----------
  R.clipboard = {};
  {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
    await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: "https://stem-for-tomorrow.vercel.app" });
    await ctx.addInitScript(() => { navigator.clipboard.writeText = (t) => (window.__blockClipboard ? Promise.reject(new DOMException("blocked", "NotAllowedError")) : Object.getPrototypeOf(navigator.clipboard).writeText.call(navigator.clipboard, t)); navigator.clipboard.write = () => Promise.reject(new DOMException("blocked", "NotAllowedError")); });
    const page = await ctx.newPage();
    await page.goto(URL, { waitUntil: "load" }); await page.locator(".layer-table select").first().waitFor();
    await page.evaluate(() => navigator.clipboard.writeText("SENTINEL-BEFORE-COPY"));
    await page.evaluate(() => { window.__blockClipboard = true; });
    await page.getByRole("button", { name: /check this wall/i }).first().click(); await page.waitForTimeout(700);
    await page.getByRole("button", { name: /copy the report/i }).click(); await page.waitForTimeout(900);
    R.clipboard.writeTextBlocked = await page.evaluate(async () => ({ status: [...document.querySelectorAll("[role=status], [aria-live], [class*=status]")].map((e) => e.innerText.trim()).filter(Boolean).slice(0, 4), clipboardNow: await navigator.clipboard.readText().catch((e) => "read err " + e.message), selectedLen: String(window.getSelection()).length, selectedText: String(window.getSelection()).slice(0, 60) }));
    await page.screenshot({ path: `${OUT}/clipboard-writeText-blocked-1366x625.png` });
    await ctx.close();
  }
  {
    // non-secure-context style: clipboard API absent entirely
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
    await ctx.addInitScript(() => { try { Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true }); } catch (e) {} });
    const page = await ctx.newPage();
    await page.goto(URL, { waitUntil: "load" }); await page.locator(".layer-table select").first().waitFor();
    await page.getByRole("button", { name: /check this wall/i }).first().click(); await page.waitForTimeout(700);
    await page.getByRole("button", { name: /copy the report/i }).click(); await page.waitForTimeout(900);
    R.clipboard.clipboardAbsent = await page.evaluate(() => ({ status: [...document.querySelectorAll("[role=status], [aria-live], [class*=status]")].map((e) => e.innerText.trim()).filter(Boolean).slice(0, 4), selectedLen: String(window.getSelection()).length, selectedText: String(window.getSelection()).slice(0, 80) }));
    await page.screenshot({ path: `${OUT}/clipboard-absent-1366x625.png` });
    await ctx.close();
  }

  // ---------- C. Indoor RH 95 %, 91 %, 90 % ----------
  {
    const { ctx, page } = await open(1366, 625);
    R.rh = {};
    for (const v of ["95", "91", "90", "60"]) {
      const f = page.locator("#wall-form input").nth(2);
      await f.click(); await f.press("Control+a"); await f.pressSequentially(v); await f.press("Tab"); await page.waitForTimeout(300);
      await page.getByRole("button", { name: /check this wall/i }).first().click(); await page.waitForTimeout(600);
      R.rh[v] = await page.evaluate(() => ({ value: document.querySelectorAll("#wall-form input")[2].value, sentence: document.querySelector(".verdict-sentence")?.innerText?.slice(0, 90) ?? null, total: document.querySelector(".verdict-subline")?.innerText?.match(/year: ([0-9.]+) g/)?.[1] ?? null, refusal: document.body.innerText.split("\n").filter((l) => /valid|specialist|wet room|90 %/.test(l)).slice(0, 4), focus: (document.activeElement.getAttribute("aria-label") || document.activeElement.tagName).slice(0, 60) }));
      if (v === "95") await page.screenshot({ path: `${OUT}/rh95-refusal-1366x625.png` });
    }
    await ctx.close();
  }

  // ---------- D. One-layer message: visible duplication? ----------
  {
    const { ctx, page } = await open(1366, 625);
    await page.getByRole("button", { name: /remove layer 3/i }).click(); await page.waitForTimeout(300);
    await page.getByRole("button", { name: /remove layer 2/i }).click(); await page.waitForTimeout(300);
    await page.getByRole("button", { name: /check this wall/i }).first().click(); await page.waitForTimeout(600);
    R.oneLayer = await page.evaluate(() => [...document.querySelectorAll("*")].filter((e) => e instanceof HTMLElement && e.children.length === 0 && /at least two layers/.test(e.innerText || "")).map((e) => { const r = e.getBoundingClientRect(); return { text: e.innerText.trim().slice(0, 90), top: Math.round(r.top), bottom: Math.round(r.bottom), visible: r.width > 0 && r.height > 0, role: e.getAttribute("role"), cls: e.className, live: e.getAttribute("aria-live") }; }));
    await page.screenshot({ path: `${OUT}/one-layer-message-1366x625.png` });
    await ctx.close();
  }

  // ---------- E. Slow network: loading state at 1.5 s ----------
  {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
    const page = await ctx.newPage();
    await page.route("**/assets/index-*.js", async (route) => { await new Promise((r) => setTimeout(r, 5000)); await route.continue(); });
    const t0 = Date.now();
    await page.goto(URL, { waitUntil: "commit" });
    await page.waitForTimeout(1500);
    R.slowNetwork = { at1500ms: (await page.evaluate(() => document.body.innerText)).slice(0, 200), h1: await page.locator("h1").count() };
    await page.screenshot({ path: `${OUT}/slow-network-1p5s-1366x625.png` });
    await page.waitForTimeout(6000);
    R.slowNetwork.loaded = await page.locator(".layer-table select").count();
    await ctx.close();
  }

  // ---------- F. Reload and back button discard edits (no persistence by spec) ----------
  {
    const { ctx, page } = await open(1366, 625);
    await setThick(page, 0, "215");
    await page.reload({ waitUntil: "load" }); await page.locator(".layer-table select").first().waitFor();
    const afterReload = await page.locator(".layer-thickness").nth(0).inputValue();
    await setThick(page, 0, "300");
    await page.getByRole("button", { name: /check this wall/i }).first().click(); await page.waitForTimeout(500);
    await page.goBack().catch(() => {});
    await page.waitForTimeout(500);
    R.persistence = { afterReloadThickness: afterReload, afterBack: await page.evaluate(() => ({ url: location.href, thickness: document.querySelector(".layer-thickness")?.value, verdict: document.querySelector(".verdict-sentence")?.innerText?.slice(0, 50) ?? null })), storage: await page.evaluate(() => { try { return [localStorage.length, sessionStorage.length]; } catch (e) { return "n/a: " + e.message; } }) };
    await ctx.close();
  }

  // ---------- G. Sticky pill geometry on the phone ----------
  {
    const { ctx, page } = await open(390, 760);
    await page.getByRole("button", { name: /check this wall/i }).filter({ visible: true }).first().click(); await page.waitForTimeout(800);
    R.stickyPill = await page.evaluate(() => { const btns = [...document.querySelectorAll("button")].filter((b) => /check this wall/i.test(b.innerText) && b.getBoundingClientRect().width > 0); return btns.map((b) => { let e = b; const chain = []; while (e && e !== document.body) { const cs = getComputedStyle(e); if (cs.position !== "static") chain.push(`${e.tagName}.${e.className} ${cs.position} bottom=${cs.bottom}`); e = e.parentElement; } const r = b.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), chain }; }).concat([...document.querySelectorAll(".verdict-band .month-cell")].slice(0, 4).map((m) => { const r = m.getBoundingClientRect(); const cs = getComputedStyle(m); return { text: m.innerText.replace(/\s+/g, " ").slice(0, 14), top: Math.round(r.top), bottom: Math.round(r.bottom), paddingBottom: cs.paddingBottom, lines: Math.round(r.height / 24) }; })); });
    await page.screenshot({ path: `${OUT}/mobile-result-sticky-pill-2x.png`, clip: { x: 0, y: 560, width: 390, height: 200 } });
    await ctx.close();
  }
  fs.writeFileSync(`${OUT}/followup.json`, JSON.stringify(R, null, 2));
  console.log("done");
} finally {
  await browser.close();
}
