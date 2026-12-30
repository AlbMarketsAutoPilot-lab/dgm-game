import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { defineConfig, type Plugin } from "vitest/config";

// S1 (owner approved, 15 Oct): only the game's own files may run, load or connect; nothing from other websites.
// Inline styles are allowed (the illustrations' animations are styles the game writes itself), inline scripts are not.
// Built game only: the development server needs its own live-reload connection. Tested with a whole game: 0 violations.
const CSP = [
  "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data:", "font-src 'self'",
  "connect-src 'self'", "manifest-src 'self'", "worker-src 'self'", "object-src 'none'", "base-uri 'none'", "form-action 'none'",
].join("; ");

const csp = (): Plugin => ({
  name: "content-security-policy",
  apply: "build",
  transformIndexHtml: () => [{ tag: "meta", attrs: { "http-equiv": "Content-Security-Policy", content: CSP }, injectTo: "head-prepend" }],
});

// Full offline (owner, 15 Oct: "all sound should be part of the package, the game fully offline"): after the build,
// the offline worker gets the list of every file of the game, so it stores all of them when it is installed, and a
// cache name made from their contents, so a new version replaces the old files at once.
const offline = (): Plugin => {
  let outDir = "";
  return {
    name: "offline-files",
    apply: "build",
    configResolved: (c) => { outDir = path.resolve(c.root, c.build.outDir); },
    closeBundle() {
      const sw = path.join(outDir, "sw.js");
      const walk = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
      const files = walk(outDir).filter((f) => f !== sw).map((f) => path.relative(outDir, f).split(path.sep).join("/")).sort();
      const hash = createHash("sha256");
      for (const f of files) hash.update(f).update(fs.readFileSync(path.join(outDir, f)));
      const src = fs.readFileSync(sw, "utf8");
      const out = src.replace('const CACHE = PREFIX + "dev";', `const CACHE = PREFIX + ${JSON.stringify(hash.digest("hex").slice(0, 12))};`)
        .replace("const FILES = [];", `const FILES = ${JSON.stringify(files.map((f) => "./" + f))};`);
      if (out === src || out.includes("const FILES = [];")) throw new Error("sw.js: the offline file list could not be filled in");
      fs.writeFileSync(sw, out);
    },
  };
};

// Audit T1 (owner, 10 Dec 2026): one file per grade for its chapter texts, loaded only when that grade is opened.
const mathChunks = (id: string) => { const m = /data[\\/]math[\\/](\w+)[\\/][^\\/]+\.json$/.exec(id); return m ? `math-${m[1]}` : undefined; };

// Owner, 30 Dec 2026: every number chapter makes its own questions, so the published game leaves out their written set 1
// (3/4 of a grade's texts; the tests and the development page keep it).
const noSets = (): Plugin => ({
  name: "no-written-sets",
  apply: "build",
  enforce: "pre",
  transform(code, id) {
    if (!mathChunks(id)) return;
    const { sets, us, ...ch } = JSON.parse(code);
    if (ch.kind !== "number") return;
    return { code: JSON.stringify(us ? { ...ch, us: { intro: us.intro } } : ch), map: null };
  },
});

// Development server only (the published game is not touched): the links to the over 1,200 voice clips are written into the
// quiz screen as one list. Otherwise every opening of the game loads one small file per clip, which made the browser
// checks slow. Voice clips added while the server runs show after a restart.
const VOICE_GLOB = 'import.meta.glob<string>("../assets/voice/*.mp3", { eager: true, query: "?url", import: "default" })';
const voiceList = (): Plugin => ({
  name: "voice-list",
  enforce: "pre",
  apply: (_, env) => env.command === "serve" && !process.env.VITEST,
  transform(code, id) {
    if (!/[\\/]src[\\/]ui[\\/]quiz\.ts$/.test(id)) return;
    if (!code.includes(VOICE_GLOB)) throw new Error("vite.config.ts: the voice clips' line in src/ui/quiz.ts has changed");
    const clips = fs.readdirSync(new URL("./src/assets/voice", import.meta.url)).filter((f) => f.endsWith(".mp3"));
    return { code: code.replace(VOICE_GLOB, JSON.stringify(Object.fromEntries(clips.map((f) => [`../assets/voice/${f}`, `/src/assets/voice/${f}`])))), map: null };
  },
});

export default defineConfig({
  // Relative asset paths, so the build works on GitHub Pages and inside the Android app (Steps 7–8).
  base: "./",
  plugins: [csp(), offline(), noSets(), voiceList()],
  // Sounds are always separate files in the package (never written into the script): the offline worker stores them,
  // and the security policy loads only the game's own files.
  build: { assetsInlineLimit: (file) => (file.endsWith(".mp3") ? false : undefined), rollupOptions: { output: { manualChunks: mathChunks } } },
  test: {
    include: ["test/**/*.test.ts"],
    setupFiles: ["test/setup-math.ts"], // audit T1: every grade's chapters loaded before the tests
  },
});
