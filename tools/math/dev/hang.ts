// Names the source line where a chapter's quiz hangs or throws: npx tsx tools/math/dev/hang.ts <chapter id>
import { ALL, seeded } from "./all";
const c = ALL.find((x) => x.id === process.argv[2])!, base = seeded(5), seen = new Map<string, number>();
for (let k = 0; k < 3000; k++) {
  let calls = 0;
  const rnd = () => { if (++calls > 2e5) throw new Error("HANG"); return base(); };
  try { c.quiz(rnd as any); } catch (e) {
    const s = ((e as Error).stack ?? "").split("\n").filter((l) => /src\/math\/(g|alg)[\w\/]+\.ts/.test(l)).slice(0, 3).map((l) => l.replace(/.*\/math\/((?:g|alg)[\w\/]+\.ts:\d+):\d+.*/, "$1")).join(" < ");
    const key = `${(e as Error).message.slice(0, 50)} @ ${s}`; seen.set(key, (seen.get(key) ?? 0) + 1);
  }
}
console.log(process.argv[2], [...seen].map(([a, b]) => `${b}x ${a}`).join("\n") || "ok");
