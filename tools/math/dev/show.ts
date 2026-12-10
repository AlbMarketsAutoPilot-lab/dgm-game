// Prints a chapter's quiz for review: npx tsx tools/math/dev/show.ts <id prefix, e.g. g2-16.> [seed=1] [brief]
// "brief" leaves out the wrong options and their corrections (much shorter output).
import { ALL, seeded } from "./all";
const only = process.argv[2], seed = Number(process.argv[3] ?? 1), brief = process.argv[4] === "brief";
for (const ch of ALL) {
  if (!ch.id.startsWith(only)) continue;
  console.log(`\n### ${ch.id}`);
  for (const q of ch.quiz(seeded(seed)) as any[]) {
    console.log(`[${q.level}] ${q.question}${q.pic ? `  {${q.pic.kind}}` : ""}${q.optionPics ? " {option pics}" : ""}`);
    console.log(`   = ${q.right}`);
    if (!brief) for (const w of q.wrong) console.log(`   x ${w.option} — ${w.text}`);
  }
}
