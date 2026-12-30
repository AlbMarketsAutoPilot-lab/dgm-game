// Other seeds than the tests, every chapter of a prefix: intro length, options, corrections, intro sums in questions, audio.
// npx tsx tools/math/dev/probe.ts <runs, e.g. 1500> <id prefix, e.g. g2-16.>; it must end "done 0 chapters with notes".
import { ALL as G2 } from "./all";
import { seeded } from "./all";

const RUNS = Number(process.argv[2] ?? 300), only = process.argv[3];
const ev = (s: string): number => { const t = s.trim().split(" "); let v = Number(t[0]); for (let i = 1; i < t.length; i += 2) v += (t[i] === "+" ? 1 : -1) * Number(t[i + 1]); return v; };
const bad: Record<string, Set<string>> = {};
const note = (id: string, m: string) => { (bad[id] ??= new Set()).add(m); };
for (const ch of G2) {
  if (only && !ch.id.includes(only)) continue;
  const introText = ch.intro.map((p: any) => `${p.heading ?? ""} ${p.text ?? ""}`).join(" ");
  if (introText.length >= 880) note(ch.id, `intro ${introText.length} letters`);
  const dc = (t: string) => t.replace(/(\d),(?=\d{3})/g, "$1"); // Grade 4 writes 345,678: compare without commas
  const introEx = [...dc(introText).replace(/\*\*/g, "").matchAll(/(\d+) ([+−]) (\d+)/g)].map((m) => m[0]);
  for (let s = 1; s <= RUNS; s++) {
    let qs;
    try { qs = ch.quiz(seeded(s)); } catch (e) { note(ch.id, `throws: ${(e as Error).message.slice(0, 120)}`); continue; }
    if (qs.length !== 6) note(ch.id, `${qs.length} questions`);
    qs.forEach((q: any, i: number) => {
      const opts = [q.answer, ...q.wrong.map((w: any) => w.option)];
      const tag = `q${i + 1}`;
      if (new Set(opts).size !== 4) note(ch.id, `${tag} options not 4 different: ${opts.join(" | ")} :: ${q.question}`);
      if (!q.right.startsWith(q.answer)) note(ch.id, `${tag} right does not start with answer`);
      for (const w of q.wrong) if (w.text.length <= 15 || w.text[0] !== w.text[0].toUpperCase()) note(ch.id, `${tag} short/lowercase correction: ${w.text}`);
      const all = JSON.stringify(q);
      if (/(?<!slope (?:is |of a vertical line is ))undefined(?! slope)|NaN|null,|Infinity/.test(all.replace(/"pic":\{[^}]*\}/g, ""))) note(ch.id, `${tag} undefined/NaN: ${q.question}`);
      for (const o of opts) if (/(^|[^\d])-\d/.test(o) || (!["g5-7.1.1", "g6-3.6.3"].includes(ch.id) && /(^|[^\d.])0 [+−]|[+−] 0(?![.\d])/.test(o))) /* 0 is a benchmark in 7.1.1, and 3.6.3 has the identity property */ note(ch.id, `${tag} negative or zero term: ${o} :: ${q.question}`);
      if (q.say || q.speak) note(ch.id, `${tag} has audio`);
      const has = (e: string, t: string, start = false) => new RegExp(`${start ? "^" : "(?:^|[^\\d])"}${e.replace(/[+]/g, "\\+")}(?!\\d)`).test(t); // whole numbers only
      for (const e of introEx) { if (has(e, dc(q.question)) || opts.some((o: string) => has(e, dc(o), true))) note(ch.id, `${tag} intro expression ${e} in question/answer`); }
      // equation options: when all options are full equations (no blank), "Which ... true" must have exactly one true
      const eqs = opts.every((o: string) => /^[\d +−]+ = [\d +−]+$/.test(o));
      if (eqs && /true\?$/.test(q.question) && !/NOT/.test(q.question)) { const t = opts.filter((o: string) => { const [l, r] = o.split(" = "); return ev(l) === ev(r); }); if (t.length !== 1 || t[0] !== q.answer) note(ch.id, `${tag} true count ${t.length}: ${q.question}`); }
      if (eqs && /NOT true\?$/.test(q.question)) { const t = opts.filter((o: string) => { const [l, r] = o.split(" = "); return ev(l) !== ev(r); }); if (t.length !== 1 || t[0] !== q.answer) note(ch.id, `${tag} false count ${t.length}`); }
      // Grade 3 Topic 17 "Step Up to Grade 4" works with numbers past 1000 (place value to 10 000s, 2-digit × tens);
      // Grade 4 works to one million (4.NBT.A.2)
      const nums = (dc(q.answer).match(/\d+/g) ?? []).map(Number), top = /^(g[5678]|alg1)-/.test(ch.id) ? 1e11 : ch.id.startsWith("g4-") ? 1000000 : ch.id.startsWith("g3-17.") ? 100000 : 1000; if (nums.some((n: number) => n > top)) note(ch.id, `${tag} big number ${q.answer}`);
    });
  }
}
for (const [id, s] of Object.entries(bad)) { console.log(`== ${id} (${s.size})`); [...s].slice(0, 6).forEach((m) => console.log("  " + m)); }
console.log("done", Object.keys(bad).length, "chapters with notes");
