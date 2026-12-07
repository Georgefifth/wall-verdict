import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";

const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/slice-r2";
const W = Number(process.env.W || 1366), H = Number(process.env.H || 625);
const tag = process.env.TAG || "laptop";
const log = [];
const t = () => ((Date.now() - T0) / 1000).toFixed(1) + "s";
let T0 = Date.now();
const note = (s) => { log.push(`${t()} ${s}`); console.log(log[log.length - 1]); };

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: W, height: H } });
const page = await ctx.newPage();
const errors = [], requests = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));
page.on("request", (r) => requests.push({ at: Date.now() - T0, url: r.url(), type: r.resourceType() }));
page.on("clipboardchange", () => {});

await page.goto(URL, { waitUntil: "load" });
note(`load event; title=${JSON.stringify(await page.title())}`);
await page.waitForTimeout(5000);
await page.screenshot({ path: `${OUT}/stranger-${tag}-00-five-seconds.png` });
const h1 = await page.locator("h1").innerText();
const sub = await page.locator("h1 ~ p, header p, p").first().innerText();
note(`h1: ${h1}`);
const first = await page.evaluate(() => document.body.innerText);
fs.writeFileSync(`${OUT}/stranger-${tag}-landing-text.txt`, first);
const ctrls = await page.evaluate(() =>
  [...document.querySelectorAll("button,a,select,input,[role=button],summary")]
    .map((e) => {
      const r = e.getBoundingClientRect();
      return `${e.tagName} "${(e.innerText || e.getAttribute("aria-label") || e.getAttribute("name") || e.value || "").trim().slice(0, 80)}" y=${Math.round(r.y)} h=${Math.round(r.height)} w=${Math.round(r.width)}`;
    }));
fs.writeFileSync(`${OUT}/stranger-${tag}-controls.txt`, ctrls.join("\n"));

// core task: click the obvious button
const btn = page.getByRole("button", { name: /check this wall/i });
note(`primary button count=${await btn.count()} visible=${await btn.first().isVisible()}`);
const box = await btn.first().boundingBox();
note(`primary button box y=${Math.round(box.y)} h=${Math.round(box.height)} foldH=${H}`);
const tc = Date.now();
await btn.first().click();
await page.getByText(/month by month/i).nth(1).waitFor().catch(() => {});
// poll for the verdict sentence to appear
await page.waitForFunction(() => /gets wet|dries|No month|does not dry|nothing condenses/i.test(document.body.innerText) && !/Your answer will appear here/.test(document.body.innerText), null, { timeout: 5000 });
note(`verdict visible ${Date.now() - tc} ms after click`);
await page.screenshot({ path: `${OUT}/stranger-${tag}-01-after-click.png` });
await page.waitForTimeout(500);
await page.screenshot({ path: `${OUT}/stranger-${tag}-02-after-click-settled.png` });
const after = await page.evaluate(() => document.body.innerText);
fs.writeFileSync(`${OUT}/stranger-${tag}-after-click-text.txt`, after);
const spin = await page.evaluate(() => document.querySelectorAll("[class*=spin],[class*=load],[aria-busy=true]").length);
note(`spinner-like elements after solve: ${spin}`);
const scrollY = await page.evaluate(() => window.scrollY);
note(`scrollY after click: ${scrollY}`);

fs.writeFileSync(`${OUT}/stranger-${tag}-log.txt`, log.join("\n") + "\n\nERRORS: " + JSON.stringify(errors) + "\n\nREQUESTS:\n" + requests.map((r) => `${r.at}ms ${r.type} ${r.url}`).join("\n"));
await browser.close();
