// The game as it is published (its security policy and offline worker, which stores every file, sounds included), plus the first visit, the keyboard and an
// accessibility scan. The test build is the published build with `?fast` allowed (S4: never in the real one).
import fs from "node:fs";
import { createRequire } from "node:module";
import { ROOT, newPage, productionBuild } from "./common.mjs";
import { checkTips } from "./tips.mjs";

const AXE = fs.readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");

/** Clicks through a game for a while (people at every seat), returns the errors seen. Math mode is off: when a card is
 * used, Mr. Lin's invitation to activate it (M4) is answered "Not now", so the card is not used. */
async function someTurns(page, clicks) {
  for (let i = 0; i < clicks; i++) {
    const b = page.locator(".guide-panel .gp-buttons button:not(:text-is('Yes, activate Math mode')), .act button").first(); // Mr. Lin's panel holds the choices
    if (await b.count()) await b.click(); else await page.waitForTimeout(40);
  }
}

/** `pub`: the test build's server; `pub.serve()` starts another one for the same build. */
export async function checkPublished(browser, pub, report) {
  const url = pub.url;
  report.add("published build", "the test build is a real production build (offline worker included)", pub.hasOfflineWorker);
  const G = "published build";

  // 1. First visit: the guide, once; then from "How to play"; Escape closes it
  {
    const { ctx, page, errors } = await newPage(browser, { guideSeen: false });
    await page.goto(url + "/");
    const shown = await page.locator(".howto").waitFor({ timeout: 8000 }).then(() => true, () => false);
    const pages = shown ? await page.locator(".g-dots i").count() : 0;
    // the picture of each page, page 1 included (Step I phase F: a picture on every page)
    const pic = () => page.evaluate(async () => (await Promise.all([...document.querySelectorAll(".howto img")].map((m) => m.decode().then(() => m.naturalWidth > 0, () => false)))).filter(Boolean).length);
    let pics = shown ? await pic() : 0;
    for (let i = 1; i < pages; i++) {
      await page.click(".g-next");
      pics += await pic();
    }
    const last = shown && (await page.textContent(".g-next")) === "Let's play!";
    if (shown) await page.click(".g-next");
    // Math mode M4: then Mr. Lin asks once whether to activate Math mode; "Not now" opens the start screen
    const math = await page.locator(".math-layer .guide-panel").waitFor({ timeout: 5000 }).then(() => true, () => false);
    if (math) await page.locator(".math-layer button", { hasText: "Not now" }).click();
    const setupAfter = await page.locator(".setup .go").waitFor({ timeout: 5000 }).then(() => true, () => false);
    await page.reload();
    await page.waitForSelector(".setup .go");
    const notAgain = !(await page.locator(".howto, .math-layer").count());
    await page.click(".how-open"); await page.waitForSelector(".howto");
    await page.keyboard.press("Escape");
    const escClosed = !(await page.locator(".howto").count());
    report.add(G, `first visit: the guide shows once, ${pages} pages (${pics} pictures of the game), then Mr. Lin's Math mode question once, then the start screen; How to play; Escape`, shown && pages === 8 && pics === 8 && last && math && setupAfter && notAgain && escClosed && !errors.length,
      [!shown && "no guide", pages !== 8 && `${pages} pages`, pics !== 8 && `${pics} of 8 pictures`, !last && "last page", !math && "no Math mode question", !setupAfter && "no start screen", !notAgain && "shown again", !escClosed && "Escape", ...errors].filter(Boolean).join(", "));
    await ctx.close();
  }

  // The build's own list of the game's files, as the offline worker has it (vite.config.ts, `offline`)
  const sw = fs.readFileSync(`${ROOT}node_modules/.browsertest/sw.js`, "utf8");
  const CACHE = "dgm-" + (/const CACHE = PREFIX \+ "([^"]+)"/.exec(sw)?.[1] ?? "");
  const FILES = JSON.parse(/const FILES = (\[.*?\]);/.exec(sw)?.[1] ?? "[]");
  const SOUNDS = ["dice", "step", "six", "good", "bad", "bump", "jump-up", "jump-down", "card", "lantern-out", "postcard", "tap", "win", "out", "menu-intro", "menu-loop", "game"];
  const soundOf = (u) => /\/assets\/([a-z-]+)-[\w-]{8}\.mp3$/.exec(u)?.[1];
  // the sound files as they are in the build folder (not taken from the worker's list, which is what is checked)
  const SOUND_FILES = fs.readdirSync(`${ROOT}node_modules/.browsertest/assets`).filter((f) => f.endsWith(".mp3")).map((f) => `./assets/${f}`);
  const packed = SOUNDS.filter((n) => !FILES.some((f) => soundOf(f) === n) || !SOUND_FILES.some((f) => soundOf(f) === n));
  report.add(G, `the package holds every file of the game for offline, all ${SOUNDS.length} sounds included (${FILES.length} files)`,
    CACHE.length > 4 && CACHE !== "dgm-dev" && !packed.length && FILES.includes("./index.html") && FILES.some((f) => f.endsWith(".js")), packed.length ? `missing: ${packed.join(", ")}` : CACHE);

  // 1b. Sound (U7): off at first; the two switches on the start screen; every sound of the package plays; the sounds
  // are used in the game; the speaker in the game; the choice kept after a reload
  {
    const { ctx, page, errors } = await newPage(browser);
    const loaded = new Set();
    page.on("response", (r) => { const n = soundOf(r.url()); if (n && r.ok()) loaded.add(n); });
    await page.goto(url + "/?fast");
    await page.waitForSelector(".setup .go");
    const pressed = () => page.evaluate(() => [...document.querySelectorAll("[data-snd]")].map((b) => b.getAttribute("aria-pressed")).join());
    const onAtFirst = (await pressed()) === "true,true"; // on by default (owner, 15 Oct)
    await page.waitForTimeout(300);
    const beforeTap = loaded.size; // browsers allow sound only after a tap: nothing before it
    await page.click('[data-snd="fx"]'); const muted = (await pressed()) === "false,true";
    await page.click('[data-snd="fx"]');
    const on = muted && (await pressed()) === "true,true";
    const broken = await page.evaluate(async (files) => {
      const ac = new AudioContext(), bad = [];
      for (const f of files) {
        try { const b = await ac.decodeAudioData(await (await fetch(f)).arrayBuffer()); if (!(b.duration > 0.05 && b.duration < 60)) bad.push(`${f} ${b.duration}s`); }
        catch (e) { bad.push(`${f}: ${e}`); }
      }
      return bad;
    }, SOUND_FILES);
    await page.waitForTimeout(500);
    const ready = SOUNDS.filter((n) => !loaded.has(n)); // all prepared at the first tap
    await page.click('[data-players="2"]');
    await page.click('[data-seat="1"]'); // both people: the test taps every turn
    await page.click(".setup .go");
    await page.locator(".guide-panel button", { hasText: "Let's go" }).click();
    await someTurns(page, 40);
    // the speaker is under Mr. Lin's panel while it is open: answer it first, as a player would
    // (his panel opens only once the pieces stop: wait until none has been open for a moment)
    for (let i = 0; i < 80; i++) {
      if (await page.locator(".gp-back").count()) { await someTurns(page, 1); continue; }
      await page.waitForTimeout(800);
      if (!(await page.locator(".gp-back").count())) break;
    }
    await page.click(".snd-open");
    await page.locator(".pop button", { hasText: "Music: on" }).click();
    const switched = await page.locator(".pop button", { hasText: "Music: off" }).count() === 1;
    await page.locator(".pop button", { hasText: "Done" }).click();
    await page.reload();
    await page.waitForSelector(".setup .go");
    const kept = (await pressed()) === "true,false";
    await page.click('[data-snd="fx"]'); await page.reload(); await page.waitForSelector(".setup .go");
    const mutedKept = (await pressed()) === "false,false";
    const ok = onAtFirst && beforeTap === 0 && on && !broken.length && !ready.length && switched && kept && mutedKept && !errors.length;
    report.add(G, `sound: on at first, starting at the first tap; all ${SOUNDS.length} sounds play and are ready; mute and unmute; the speaker; the choice kept after a reload`, ok,
      [!onAtFirst && "not on at first", beforeTap && "sound loaded before the first tap", !on && "switches", !mutedKept && "mute not kept", ...broken, ready.length && `not prepared: ${ready.join(", ")}`, !switched && "speaker popup", !kept && "not kept", ...errors].filter(Boolean).join(", "));
    await ctx.close();
  }

  // 1c. Mr. Lin's tips, game time and his words when the die is passed (Step I phase F)
  await checkTips(browser, url, report, G);

  // 2. Security policy and offline: a game with a reload, then the site gone; another app's cache on the same address
  // survives. Offline is tested by really stopping this check's own server (the browser tool's "offline" switch can
  // bypass the game's offline worker, which is not what a player's phone does).
  {
    const own = await pub.serve(), url = own.url;
    const { ctx, page, errors } = await newPage(browser);
    await page.goto(url + "/manifest.webmanifest");
    await page.evaluate(async () => (await caches.open("another-app")).put("/x", new Response("x")));
    await page.goto(url + "/?fast");
    await page.waitForSelector(".setup .go");
    await page.click('[data-players="3"]');
    for (const i of [1, 2]) await page.click(`[data-seat="${i}"]`);
    await page.click(".setup .go");
    await page.locator(".guide-panel button", { hasText: "Let's go" }).click();
    await someTurns(page, 60);
    await page.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(800);
    await page.reload();
    await page.click(".setup .continue");
    await page.locator(".pop button", { hasText: "Let's go on!" }).click();
    await someTurns(page, 40);
    const caches = await page.evaluate(() => caches.keys());
    report.add(G, "security policy: no violation in a game with a reload and Continue", !errors.length, errors.slice(0, 3).join(" | "));
    report.add(G, "another app's cache on the same address is left alone", caches.includes("another-app"), caches.join(", "));
    // offline once the worker is installed: it has then stored every file of the game (sound was never switched on here)
    const stored = await page.waitForFunction(async ([name, files]) => {
      if (!navigator.serviceWorker.controller || !(await caches.has(name))) return false;
      const keys = new Set((await (await caches.open(name)).keys()).map((r) => new URL(r.url).pathname));
      return files.every((f) => keys.has(f.slice(1)));
    }, [CACHE, FILES.map((f) => f.replace(/^\./, ""))], { timeout: 30000, polling: 500 }).then(() => true, () => false);
    let offline = false, starts = false, sounds = [], legal = [], why = stored ? "" : `the offline worker did not store all ${FILES.length} files within 30 s`;
    if (stored) {
      await own.close(); // the site is gone
      errors.length = 0; // from now on, failed downloads are expected (the worker answers instead)
      try {
        await page.goto(url + "/"); // opening the game again, offline, as a player would
        offline = await page.locator(".setup .go").waitFor({ timeout: 8000 }).then(() => true, () => false);
        if (offline) {
          // sound (on by default) starting for the first time with the site gone: every sound must come from the device
          await page.click(".setup h1");
          sounds = await page.evaluate(async (files) => {
            const ac = new AudioContext(), bad = [];
            for (const f of files) { try { await ac.decodeAudioData(await (await fetch(f)).arrayBuffer()); } catch (e) { bad.push(f); } }
            return bad;
          }, SOUND_FILES);
          await page.click(".setup .go"); starts = await page.locator(".guide-panel button", { hasText: "Let's go" }).waitFor({ timeout: 8000 }).then(() => true, () => false);
          if (starts) { await page.locator(".guide-panel button", { hasText: "Let's go" }).click(); await someTurns(page, 20); }
          for (const [file, title] of [["copyright.html", "Copyright"], ["privacy.html", "Privacy Policy"]]) {
            await page.goto(`${url}/${file}`);
            if ((await page.textContent("h1").catch(() => "")) !== title) legal.push(file);
          }
        }
        if (sounds.length) why = `sounds not on the device: ${sounds.join(", ")}`;
        if (legal.length) why += ` pages not on the device: ${legal.join(", ")}`;
      } catch (e) {
        const state = await page.evaluate(async (name) => ({ controlled: !!navigator.serviceWorker.controller, keys: (await (await caches.open(name)).keys()).map((r) => new URL(r.url).pathname + new URL(r.url).search) }), CACHE).catch((x) => String(x));
        why = `${String(e).split("\n")[0]}; worker: ${JSON.stringify(state)}`;
      }
    }
    const failed = errors.filter((e) => !/^(net::|Failed to fetch)/.test(e));
    report.add(G, "offline (the site gone): the game opens, sound starting for the first time plays every sound, a game is played, the copyright and privacy pages open", offline && starts && !sounds.length && !legal.length && !failed.length, why || failed.slice(0, 3).join(" | "));
    await ctx.close();
    await own.close().catch(() => {});
  }

  // 2b. Copyright and privacy (owner, 15 Oct, for Google Play): the notice on the start screen, its two links, the
  // pages and their way back; the third-party licences; no security-policy violation
  {
    const { ctx, page, errors } = await newPage(browser);
    await page.goto(url + "/"); await page.waitForSelector(".setup .go");
    const notice = (await page.textContent(".setup .s-legal"))?.includes("© 2026 Connect AL");
    const seen = [];
    for (const [link, title, words] of [["Copyright", "Copyright", "All rights reserved"], ["Privacy", "Privacy Policy", "collects no personal data"]]) {
      await page.locator(".setup .s-legal a", { hasText: link }).click();
      await page.waitForSelector("h1");
      const ok = (await page.textContent("h1")) === title && (await page.textContent("body")).includes(words) && (await page.textContent("body")).includes("Connect AL");
      if (!ok) seen.push(`${link} page`);
      if (link === "Copyright") {
        const r = await page.request.get(url + "/licenses/third-party.txt"), t = r.ok() ? await r.text() : "";
        if (!(t.includes("SIL OPEN FONT LICENSE") && t.includes("CC0") && t.includes("MIT License"))) seen.push("third-party licences");
      }
      await page.locator("a.back").click();
      if (!(await page.locator(".setup .go").waitFor({ timeout: 8000 }).then(() => true, () => false))) seen.push(`back from ${link}`);
    }
    report.add(G, "copyright and privacy: the notice on the start screen, both pages, the licences, back to the game", notice && !seen.length && !errors.length,
      [!notice && "no notice", ...seen, ...errors].filter(Boolean).join(", "));
    await ctx.close();
  }

  // 3. Tampered or blocked storage: no crash, nothing runs, no Continue for a broken save
  for (const [name, setup] of [
    ["broken values", () => { localStorage.setItem("dgm.postcards.v1", "{not json"); localStorage.setItem("dgm.game.v1", '{"v":1,"board":"__proto__"}'); }],
    ["markup in the data", () => { localStorage.setItem("dgm.postcards.v1", JSON.stringify(['<img src=x onerror="window.__x=1">'])); localStorage.setItem("dgm.game.v1", JSON.stringify({ v: 1, board: "short", answers: ["<b>"] })); }],
  ]) {
    const { ctx, page, errors } = await newPage(browser);
    await page.goto(url + "/"); await page.evaluate(setup); await page.reload();
    await page.waitForSelector(".setup .go");
    await page.click(".album-open"); await page.waitForSelector(".album");
    const ran = await page.evaluate(() => !!window.__x), cont = await page.locator(".continue").count();
    report.add(G, `tampered storage (${name}): no error, nothing runs, no Continue`, !errors.length && !ran && !cont, [...errors, ran && "script ran", cont && "Continue shown"].filter(Boolean).join(", "));
    await ctx.close();
  }

  // 4. The keyboard (U5): Tab reaches the board; arrows walk it; Enter tells what a square does; Escape closes
  {
    const { ctx, page, errors } = await newPage(browser);
    // computer players at normal speed: nothing interrupts the check (a person's new turn would close the popup)
    await page.goto(url + "/"); await page.waitForSelector(".setup .go");
    await page.click('[data-seat="0"]');
    await page.click(".setup .go");
    await page.waitForSelector(".overview-board .pick");
    let onBoard = false;
    for (let i = 0; i < 30 && !onBoard; i++) { await page.keyboard.press("Tab"); onBoard = await page.evaluate(() => !!document.activeElement?.closest?.(".overview-board")); }
    for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowRight");
    const at = await page.evaluate(() => document.activeElement?.getAttribute("data-pos"));
    await page.keyboard.press("Enter");
    const info = await page.locator(".pop.info .pop-title").textContent().catch(() => ""); // Step I: no square numbers on screen
    await page.keyboard.press("Escape");
    const closed = !(await page.locator(".pop.info:not([hidden])").count());
    report.add(G, "keyboard: Tab to the board, arrows, Enter, Escape", onBoard && at === "3" && info === "Home Town" && closed && !errors.length,
      `board ${onBoard}, focus on ${at}, popup "${info}", closed ${closed}${errors.length ? ", " + errors[0] : ""}`);
    await ctx.close();
  }

  // 5. Accessibility scan (axe-core): no serious or critical problem on any screen
  {
    // the scanner is injected into the page: this test window lets it past the security policy (the game's own
    // scripts are unchanged; section 2 checks the policy itself)
    const { ctx, page } = await newPage(browser, { guideSeen: false, bypassCSP: true });
    const scan = async (where) => {
      await page.addScriptTag({ content: AXE });
      const v = await page.evaluate(async () => (await window.axe.run(document)).violations.filter((x) => x.impact === "serious" || x.impact === "critical").map((x) => `${x.id} (${x.nodes.length})`));
      report.add(G, `accessibility: ${where}`, !v.length, v.join(", "));
    };
    await page.goto(url + "/"); await page.waitForSelector(".howto"); await scan("the guide");
    await page.keyboard.press("Escape"); await page.waitForSelector(".math-layer .guide-panel"); await scan("Mr. Lin's Math mode question");
    await page.locator(".math-layer button", { hasText: "Not now" }).click(); await page.waitForSelector(".setup .go"); await scan("the start screen");
    await page.click(".album-open"); await scan("the postcard album"); await page.keyboard.press("Escape");
    // Step I phase E: the Records page, with records in its table (written straight into this test window's storage)
    await page.evaluate(() => localStorage.setItem("dgm.records.v1", JSON.stringify([{ s: 754, seat: 1, date: "2026-11-26", players: 3, destination: "lantern-festival" }, { s: 3723, seat: 3, date: "2026-11-20", players: 4, destination: "lantern-festival" }])));
    await page.click(".records-open"); await page.waitForSelector(".records .r-table"); await scan("the Records"); await page.keyboard.press("Escape");
    await page.click(".setup .go"); await page.locator(".guide-panel button", { hasText: "Let's go" }).waitFor(); await scan("the game screen with Mr. Lin's panel");
    await page.goto(url + "/copyright.html"); await scan("the copyright page");
    await page.goto(url + "/privacy.html"); await scan("the privacy page");
    await ctx.close();
  }

  // 6. S4: the real published build cannot be fast-forwarded (the `?fast` code is not even in it)
  {
    const outDir = `${ROOT}node_modules/.browsertest-prod`;
    await productionBuild(outDir);
    const js = fs.readdirSync(`${outDir}/assets`).filter((f) => f.endsWith(".js")).map((f) => fs.readFileSync(`${outDir}/assets/${f}`, "utf8")).join("");
    fs.rmSync(outDir, { recursive: true, force: true });
    // the minifier may write the word with any quote: "fast", 'fast' or `fast`
    report.add(G, "the published build has no fast-forward", !/["'`]fast["'`]/.test(js));
  }
}
