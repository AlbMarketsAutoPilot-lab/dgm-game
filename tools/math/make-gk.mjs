// Math mode M9: writes the Kindergarten chapter files (data/math/gk/<number>.json) from src/math/gk.ts: the introduction,
// and set 1 = the chapter's generator with seed 1; marks each chapter's file in data/math/course.json.
//   node tools/math/make-gk.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { createServer } from "vite";

const root = new URL("../../", import.meta.url);
const server = await createServer({ root: root.pathname, server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
try {
  const { GK, seeded } = await server.ssrLoadModule("/src/math/gk.ts");
  const coursePath = new URL("data/math/course.json", root), course = JSON.parse(readFileSync(coursePath, "utf8"));
  const entries = new Map(course.grades.flatMap((g) => g.topics.flatMap((t) => t.lessons.flatMap((l) => l.chapters))).map((c) => [c.id, c]));
  for (const ch of GK) {
    const e = entries.get(ch.id);
    if (!e) throw new Error(`not in the course: ${ch.id}`);
    const file = {
      id: ch.id, number: e.number, name: e.name,
      description: "Kindergarten, Topic 1 (docs/prompts/MathMode.md, Step M9; the owner asked on 30 Nov 2026 for the whole Topic to be written without a round of approval per chapter). A number chapter: its pictures are drawn from its numbers; set 1 is its generator (src/math/gk.ts) with seed 1, and every quiz is new. Written by tools/math/make-gk.mjs: change src/math/gk.ts, then run it again.",
      kind: "number", intro: ch.intro, sets: [{ questions: ch.quiz(seeded(1)) }],
    };
    writeFileSync(new URL(`data/math/gk/${e.number}.json`, root), JSON.stringify(file, null, 2) + "\n");
    e.file = `gk/${e.number}.json`;
  }
  let s = JSON.stringify(course, null, 2);
  s = s.replace(/\{\n\s+"id": "([^"]+)",\n\s+"number": "([^"]+)",\n\s+"name": "((?:[^"\\]|\\.)+)",\n\s+"short": "((?:[^"\\]|\\.)+)"(,\n\s+"file": "([^"]+)")?\n\s+\}/g,
    (_, id, number, name, short, __, file) => `{ "id": "${id}", "number": "${number}", "name": "${name}", "short": "${short}"${file ? `, "file": "${file}"` : ""} }`)
    .replace(/"name": "((?:[^"\\]|\\.)+)",\n\s+"short": "((?:[^"\\]|\\.)+)"/g, '"name": "$1", "short": "$2"');
  writeFileSync(coursePath, s + "\n");
  console.log(`${GK.length} chapters written`);
} finally {
  await server.close();
}
