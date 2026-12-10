// Many quizzes per chapter, in seconds: throws, 4 different options, corrections, negative numbers.
// npx tsx tools/math/dev/stress.ts <id prefix, e.g. g2-16.> [quizzes per chapter=20000]   (run it with a kill timeout)
import { ALL, seeded } from "./all";
const only = process.argv[2], n = Number(process.argv[3] ?? 20000);
for (const c of ALL.filter((x) => x.id.startsWith(only))) {
  const rnd = seeded(77), bad = new Map<string, string>(), t0 = Date.now();
  for (let k = 0; k < n; k++) {
    let qs; try { qs = c.quiz(rnd); } catch (e) { bad.set(`throws: ${(e as Error).message.replace(/\d+/g, "N")}`, ""); continue; }
    for (const q of qs) {
      const opts = [q.answer, ...q.wrong.map((w) => w.option)];
      if (new Set(opts).size !== 4) bad.set("4 different options", q.question);
      for (const w of q.wrong) if (w.text.length <= 15 || w.text[0] !== w.text[0].toUpperCase()) bad.set(`short/lowercase: ${w.text}`, q.question);
      if (opts.some((o) => /(^|[^\d])-\d/.test(o)) || /-\d/.test(q.right + q.wrong.map((w) => w.text).join(" "))) bad.set("negative number", q.question);
    }
  }
  console.log(c.id, Date.now() - t0, "ms", [...bad].slice(0, 20).map(([a, b]) => `${a} << ${b}`).join("\n") || "ok");
}
