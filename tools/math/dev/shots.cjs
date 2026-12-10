// Screenshots of chosen questions at phone and PC sizes (needs vite on port 5179, see docs/prompts/MathMode_M9_G3.md):
// node tools/math/dev/shots.cjs <out folder> '[["g2-16.1.2",[0,5]]]'   (chapter ids, question indexes from 0); SIZES='[[844,390]]' for one size
const { chromium } = require("playwright");
const out = process.argv[2]; // a scratchpad folder
const jobs = JSON.parse(process.argv[3] || "[]");
const sizes = JSON.parse(process.env.SIZES || "[[390,844],[360,640],[844,390]]"); // SIZES='[[844,390]]' for one size
(async () => {
  const b = await chromium.launch();
  for (const [w, h] of sizes) for (const [id, qs] of jobs) for (const k of qs) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const errs = []; p.on("pageerror", (e) => errs.push(e.message));
    const [grade, ch] = id.split("-");
    await p.goto(`http://localhost:5179/quiz.html?fast&set1&grade=${grade}&gk=${ch}`);
    await p.locator(".qz-chapter").first().click(); await p.locator(".qz-go").click();
    await p.locator(".qz-sq").nth(k).click(); await p.waitForTimeout(400);
    const over = await p.evaluate(() => { const r = []; for (const el of document.querySelectorAll("svg.art, .qz-opt, .qz-ask")) { const b = el.getBoundingClientRect(); if (b.right > innerWidth + 1 || b.bottom > innerHeight + 1 || b.left < -1) r.push(`${el.className.baseVal ?? el.className} ${Math.round(b.left)},${Math.round(b.top)} ${Math.round(b.width)}x${Math.round(b.height)}`); } return r; });
    await p.screenshot({ path: `${out}/${ch}-q${k + 1}-${w}x${h}.png` });
    if (errs.length || over.length) console.log(ch, k + 1, `${w}x${h}`, errs, over);
    await p.close();
  }
  await b.close(); console.log("done");
})();
