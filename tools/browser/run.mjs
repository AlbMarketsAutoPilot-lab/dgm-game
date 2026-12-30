// npm run test:browser (C3, owner approved 15 Oct): the game tested in a real browser.
//   1. Whole games through the game screen, replayed in the engine turn by turn (reload and Leave included).
//   2. Every screen and popup at 22 screen sizes, from a folded phone to a 2560 × 1440 PC screen.
//   2b. Chosen moments of real games (audit, 27 Nov 2026): leaving in a choice, Skipping Stones, a robot's forced card.
//   3. The published build: security policy, offline, other apps' caches, tampered storage, the first-visit guide,
//      the keyboard, an accessibility scan, no fast-forward.
// QUICK=1 plays fewer games and checks fewer sizes. CHROMIUM_PATH=… uses another Chromium than Playwright's own.
import fs from "node:fs";
import { ROOT, Report, devServer, launch, testBuild } from "./common.mjs";
import { playGame } from "./games.mjs";
import { SIZES, checkScreens } from "./screens.mjs";
import { checkPublished } from "./published.mjs";
import { checkMoments } from "./moments.mjs";

const quick = !!process.env.QUICK;
// A watchdog: a check that waits forever is a failure, not a hang
setTimeout(() => { console.error("✗ the browser tests took over 60 minutes: stopped"); process.exit(1); }, 60 * 60_000).unref();
const report = new Report();
const browser = await launch();
const dev = await devServer();
let pub = null;
try {
  // 1. Whole games (in parallel)
  const GAMES = [ // Step I phase C8: the Lantern Festival
    { name: "4 people, reloaded at turn 12", players: 4, people: [0, 1, 2, 3], brk: { kind: "reload", at: 12 } },
    { name: "3 people, left at turn 20 and continued", players: 3, people: [0, 1, 2], brk: { kind: "leave", at: 20 } },
    { name: "1 person and 3 robots", players: 4, people: [0] },
    { name: "2 people", players: 2, people: [0, 1] },
    { name: "2 people and 1 robot", players: 3, people: [0, 2] },
  ].slice(0, quick ? 2 : undefined);
  const results = await Promise.all(GAMES.map((g) => playGame(browser, dev.url, g).catch((e) => ({ diffs: [String(e)], errors: [], turns: 0, compared: 0 }))));
  results.forEach((r, i) => {
    const g = GAMES[i], bad = [...r.diffs, ...r.errors, ...(g.brk && !r.broke?.same ? [`${g.brk.kind}: board not the same after Continue`] : [])];
    report.add("whole games", g.name, !bad.length, bad.length ? bad.slice(0, 3).join(" | ") : `${r.turns} turns${r.notes ? `, ${r.notes} robot notifications and no Mr. Lin panel for robots` : ""}${r.compared ? `, ${r.compared} compared with the engine` : ", winner and final board compared"}`);
  });

  // 2. Screen sizes
  const sizes = quick ? SIZES.filter(([, , n]) => ["fold", "se1", "iphone14", "se1-land", "ipad-land", "pc-1080"].includes(n)) : SIZES;
  // a fresh browser for every 5 sizes: the development server serves the game as about 1,350 small files a page, and after
  // about a million requests one browser drops every connection (seen on 30 Dec 2026)
  const problems = [];
  let combos = 0;
  for (let i = 0; i < sizes.length; i += 5) {
    const own = await launch();
    try {
      const r = await checkScreens(own, dev.url, sizes.slice(i, i + 5));
      problems.push(...r.problems);
      combos += r.combos;
    } finally {
      await own.close();
    }
  }
  report.add("screen sizes", `${combos} screen / size combinations`, !problems.length, problems.length ? `${problems.length} problems: ${problems.slice(0, 5).join(" | ")}` : "no problem");

  // 2b. Chosen moments of real games
  await checkMoments(browser, dev.url, report).catch((e) => report.add("chosen moments", "the checks ran to the end", false, String(e).split("\n")[0]));

  // 3. The published build
  pub = await testBuild();
  await checkPublished(browser, pub, report).catch((e) => report.add("published build", "the checks ran to the end", false, String(e).split("\n")[0]));
} finally {
  await browser.close();
  await dev.close();
  await pub?.close();
  fs.rmSync(`${ROOT}node_modules/.browsertest`, { recursive: true, force: true });
}
const failed = report.rows.filter((r) => !r.ok).length;
console.log(`\n${report.rows.length - failed} of ${report.rows.length} browser checks passed.`);
process.exit(report.ok ? 0 : 1);
