// Math mode M9: writes the Kindergarten and Grade 1 to Grade 8 and Algebra 1 chapter files (data/math/gk|g1|g2|g3|g4|g5|g6|g7|g8|alg1/<number>.json) from src/math/gk.ts, g1.ts, g2.ts, g3.ts, g4.ts, g5.ts, g6.ts, g7.ts, g8.ts and alg1.ts (never g5/1.1.3.json, the owner-approved sample): the introduction,
// and set 1 = the chapter's generator with seed 1; marks each chapter's file in data/math/course.json.
//   node tools/math/make-gk.mjs
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "vite";

const root = new URL("../../", import.meta.url);
const server = await createServer({ root: root.pathname, server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
try {
  const { GK, seeded } = await server.ssrLoadModule("/src/math/gk.ts");
  const { G1 } = await server.ssrLoadModule("/src/math/g1.ts");
  const { G2 } = await server.ssrLoadModule("/src/math/g2.ts");
  const { G3 } = await server.ssrLoadModule("/src/math/g3.ts");
  const { G4 } = await server.ssrLoadModule("/src/math/g4.ts");
  const { G5 } = await server.ssrLoadModule("/src/math/g5.ts");
  const { G6 } = await server.ssrLoadModule("/src/math/g6.ts");
  const { G7 } = await server.ssrLoadModule("/src/math/g7.ts");
  const { G8 } = await server.ssrLoadModule("/src/math/g8.ts");
  const { ALG1 } = await server.ssrLoadModule("/src/math/alg1.ts");
  const coursePath = new URL("data/math/course.json", root), course = JSON.parse(readFileSync(coursePath, "utf8"));
  const entries = new Map(course.grades.flatMap((g) => g.topics.flatMap((t) => t.lessons.flatMap((l) => l.chapters))).map((c) => [c.id, c]));
  for (const ch of [...GK, ...G1, ...G2, ...G3, ...G4, ...G5, ...G6, ...G7, ...G8, ...ALG1]) {
    if (ch.id === "g5-1.1.3") throw new Error("g5-1.1.3 is the owner-approved sample: never written here");
    const e = entries.get(ch.id);
    if (!e) throw new Error(`not in the course: ${ch.id}`);
    const file = {
      id: ch.id, number: e.number, name: e.name,
      description: ch.id.startsWith("alg1-") ? "Algebra 1 (docs/prompts/MathMode.md, Step M9; written without a round of approval per chapter, at the owner's request). A number chapter: its pictures are drawn from its numbers; numbers past 999 are written with commas; word problems use generators, with Algebra 1 story sentences in two or three forms where only names, things and numbers change; no voice; a chapter with measurement units has a Metric and a US version. Set 1 is its generator (src/math/alg1/, one file per Topic) with seed 1, and every quiz is new. Written by tools/math/make-gk.mjs: change src/math/alg1/, then run it again." : ch.id.startsWith("g8-") ? "Grade 8 (docs/prompts/MathMode.md, Step M9; written without a round of approval per chapter, at the owner's request). A number chapter: its pictures are drawn from its numbers; numbers past 999 are written with commas; word problems use generators, with Grade 8 story sentences in two or three forms where only names, things and numbers change; no voice; a chapter with measurement units has a Metric and a US version. Set 1 is its generator (src/math/g8/, one file per Topic) with seed 1, and every quiz is new. Written by tools/math/make-gk.mjs: change src/math/g8/, then run it again." : ch.id.startsWith("g7-") ? "Grade 7 (docs/prompts/MathMode.md, Step M9; written without a round of approval per chapter, at the owner's request). A number chapter: its pictures are drawn from its numbers; numbers past 999 are written with commas; word problems use generators, with Grade 7 story sentences in two or three forms where only names, things and numbers change; no voice; a chapter with measurement units has a Metric and a US version. Set 1 is its generator (src/math/g7/, one file per Topic) with seed 1, and every quiz is new. Written by tools/math/make-gk.mjs: change src/math/g7/, then run it again." : ch.id.startsWith("g6-") ? "Grade 6 (docs/prompts/MathMode.md, Step M9; written without a round of approval per chapter, at the owner's request). A number chapter: its pictures are drawn from its numbers; numbers past 999 are written with commas; word problems use generators, with Grade 6 story sentences in two or three forms where only names, things and numbers change; no voice; a chapter with measurement units has a Metric and a US version. Set 1 is its generator (src/math/g6/, one file per Topic) with seed 1, and every quiz is new. Written by tools/math/make-gk.mjs: change src/math/g6/, then run it again." : ch.id.startsWith("g5-") ? "Grade 5 (docs/prompts/MathMode.md, Step M9; written without a round of approval per chapter, at the owner's request). A number chapter: its pictures are drawn from its numbers; numbers past 999 are written with commas; word problems use generators, with Grade 5 story sentences in two or three forms where only names, things and numbers change; no voice; a chapter with measurement units has a Metric and a US version. Set 1 is its generator (src/math/g5/, one file per Topic) with seed 1, and every quiz is new. Written by tools/math/make-gk.mjs: change src/math/g5/, then run it again." : ch.id.startsWith("g4-") ? "Grade 4 (docs/prompts/MathMode.md, Step M9; written without a round of approval per chapter, at the owner's request). A number chapter: its pictures are drawn from its numbers; numbers past 999 are written with commas; word problems use generators, with fixed Grade 4 story sentences where only names, things and numbers change; no voice; a chapter with measurement units has a Metric and a US version. Set 1 is its generator (src/math/g4/, one file per Topic) with seed 1, and every quiz is new. Written by tools/math/make-gk.mjs: change src/math/g4/, then run it again." : ch.id.startsWith("g3-") ? "Grade 3 (docs/prompts/MathMode.md, Step M9; written without a round of approval per chapter, at the owner's request). A number chapter: its pictures are drawn from its numbers; word problems use generators, with fixed Grade 3 story sentences where only names, things and numbers change; no voice. Set 1 is its generator (src/math/g3/, one file per Topic) with seed 1, and every quiz is new. Written by tools/math/make-gk.mjs: change src/math/g3/, then run it again." : ch.id.startsWith("g2-") ? "Grade 2 (docs/prompts/MathMode.md, Step M9; written without a round of approval per chapter, at the owner's request). A number chapter: its pictures are drawn from its numbers; word problems use generators too, with fixed Grade 2 story sentences where only names, things and numbers change (owner, 3 Dec 2026); no voice. Set 1 is its generator (src/math/g2.ts) with seed 1, and every quiz is new. Written by tools/math/make-gk.mjs: change src/math/g2.ts, then run it again." : ch.id.startsWith("g1-") ? "Grade 1 (docs/prompts/MathMode.md, Step M9; written without a round of approval per chapter, at the owner's request). A number chapter: its pictures are drawn from its numbers; word problems use fixed story sentences where only names, things and numbers change (owner, 1 Dec 2026); no voice. Set 1 is its generator (src/math/g1.ts) with seed 1, and every quiz is new. Written by tools/math/make-gk.mjs: change src/math/g1.ts, then run it again." : "Kindergarten, Topic 1 (docs/prompts/MathMode.md, Step M9; the owner asked on 30 Nov 2026 for the whole Topic to be written without a round of approval per chapter). A number chapter: its pictures are drawn from its numbers; set 1 is its generator (src/math/gk.ts) with seed 1, and every quiz is new. Written by tools/math/make-gk.mjs: change src/math/gk.ts, then run it again.",
      kind: "number", intro: ch.intro, sets: [{ questions: ch.quiz(seeded(1)) }],
      ...(ch.us ? { us: { intro: ch.us.intro, sets: [{ questions: ch.us.quiz(seeded(1)) }] } } : {}), // Metric above, US here (owner, 11 Dec 2026)
    };
    const grade = ch.id.split("-")[0];
    mkdirSync(new URL(`data/math/${grade}/`, root), { recursive: true });
    writeFileSync(new URL(`data/math/${grade}/${e.number}.json`, root), JSON.stringify(file, null, 2) + "\n");
    e.file = `${grade}/${e.number}.json`;
  }
  let s = JSON.stringify(course, null, 2);
  s = s.replace(/\{\n\s+"id": "([^"]+)",\n\s+"number": "([^"]+)",\n\s+"name": "((?:[^"\\]|\\.)+)",\n\s+"short": "((?:[^"\\]|\\.)+)"(,\n\s+"file": "([^"]+)")?\n\s+\}/g,
    (_, id, number, name, short, __, file) => `{ "id": "${id}", "number": "${number}", "name": "${name}", "short": "${short}"${file ? `, "file": "${file}"` : ""} }`)
    .replace(/"name": "((?:[^"\\]|\\.)+)",\n\s+"short": "((?:[^"\\]|\\.)+)"/g, '"name": "$1", "short": "$2"');
  writeFileSync(coursePath, s + "\n");
  console.log(`${GK.length + G1.length + G2.length + G3.length + G4.length + G5.length + G6.length + G7.length + G8.length + ALG1.length} chapters written`);
} finally {
  await server.close();
}
