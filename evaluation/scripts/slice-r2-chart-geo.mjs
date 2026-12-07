import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/slice-r2";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1366, height: 625 } });
await page.goto(URL, { waitUntil: "load" });
await page.getByRole("button", { name: /check this wall/i }).first().click(); await page.waitForTimeout(300);
const R = await page.evaluate(() => {
  const svg = document.querySelector(".chart-holder svg");
  const polys = [...svg.querySelectorAll("polyline, path")].map((p) => { const b = p.getBoundingClientRect(); return { tag: p.tagName, cls: p.getAttribute("class"), points: p.getAttribute("points")?.slice(0, 80), x: b.x, y: b.y, w: b.width, h: b.height, stroke: p.getAttribute("stroke") }; });
  // crossing: find pairs of polylines, compute intersection x in px
  const lines = [...svg.querySelectorAll("polyline")].map((p) => ({ cls: p.getAttribute("class"), pts: p.getAttribute("points").trim().split(/\s+/).map((s) => s.split(",").map(Number)) }));
  const cross = [];
  for (let i = 0; i < lines.length; i++) for (let j = i + 1; j < lines.length; j++) {
    const A = lines[i].pts, B = lines[j].pts; if (A.length !== B.length) continue;
    for (let k = 0; k < A.length - 1; k++) { const d0 = A[k][1] - B[k][1], d1 = A[k + 1][1] - B[k + 1][1]; if (d0 === 0 || (d0 > 0) !== (d1 > 0)) { const t = d0 / (d0 - d1); cross.push({ a: lines[i].cls, b: lines[j].cls, k, x: +(A[k][0] + t * (A[k + 1][0] - A[k][0])).toFixed(2), y: +(A[k][1] + t * (A[k + 1][1] - A[k][1])).toFixed(2) }); } }
  }
  const toPx = (x, y) => { const pt = svg.createSVGPoint(); pt.x = x; pt.y = y; const m = svg.getScreenCTM(); const q = pt.matrixTransform(m); return { px: +q.x.toFixed(2), py: +q.y.toFixed(2) }; };
  const crossPx = cross.map((c) => ({ ...c, ...toPx(c.x, c.y) }));
  const markers = [...svg.querySelectorAll("line, .marker, [class*=marker], [class*=wedge], [class*=hatch], pattern")].map((e) => { const b = e.getBoundingClientRect(); return { tag: e.tagName, cls: e.getAttribute("class"), x: +b.x.toFixed(1), w: +b.width.toFixed(1), x1: e.getAttribute("x1"), x2: e.getAttribute("x2") }; }).filter((m) => m.tag !== "line" || m.cls);
  const labels = [...svg.querySelectorAll("text")].map((t) => t.textContent);
  const drawing = document.querySelector(".drawing-holder svg");
  const rects = [...drawing.querySelectorAll("rect")].map((r) => ({ w: +r.getBoundingClientRect().width.toFixed(2), fill: r.getAttribute("fill"), cls: r.getAttribute("class") })).filter((r) => r.w > 2);
  return { polys, cross, crossPx, markers, labels, rects };
});
console.log(JSON.stringify(R, null, 1));
fs.writeFileSync(`${OUT}/chart-geometry.json`, JSON.stringify(R, null, 2));
await browser.close();
