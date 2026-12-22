// Grade 5 Topic 14 (Graph Points on the Coordinate Plane): every question's answer worked out again from the picture's
// points, table and lines and the question's words, every mistake checked to be wrong, and every worked sum in a
// correction checked (test/math-g5.test.ts).
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";
import { one, pred } from "./check08";

type P = [number, number];
type Plane = Extract<CountPic, { kind: "plane" }>;
const clean = (t: string) => t.replace(/\u00a0/g, " ").replace(/(\d),(?=\d{3})/g, "$1");
const ev = (e: string) => Function(`return (${e.replace(/−/g, "-").replace(/×/g, "*").replace(/÷/g, "/")});`)() as number;
const worked = (t: string) => { for (const m of t.matchAll(/(\d+(?: [×÷+−] \d+)+) = (\d+)/g)) expect(ev(m[1]), `${m[0]} in: ${t}`).toBe(Number(m[2])); };
const PR = "\\((\\d+), (\\d+)\\)", pairs = (t: string): P[] => [...t.matchAll(new RegExp(PR, "g"))].map((m) => [Number(m[1]), Number(m[2])]);
const eq = (a: P, b: P) => a[0] === b[0] && a[1] === b[1];
const way = (a: P, b: P) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
const go = (t: string): P => { const m = /(\d+) (right|left)(?:,| and) (\d+) (up|down)/.exec(t)!; return [Number(m[1]) * (m[2] === "right" ? 1 : -1), Number(m[3]) * (m[4] === "up" ? 1 : -1)]; };
const rule = (t: string) => { const m = /y = (?:(\d+) × )?x(?: \+ (\d+))?/.exec(t)!; expect(m, t).not.toBeNull(); return (x: number) => Number(m[1] ?? 1) * x + Number(m[2] ?? 0); };
/** the drawing holds what it shows: points and lines inside the grid, on a mark or halfway between two marks */
function sound(p: Plane, s: string) {
  if (p.bare) { expect(p.tab && !p.pts && !p.lns, s).toBe(true); return; }
  const sx = p.sx ?? 1, sy = p.sy ?? 1;
  for (const [x, y] of [...(p.pts ?? []), ...(p.loop ?? []), ...(p.lns ?? []).flatMap((l) => l.p)]) {
    expect(x >= 0 && y >= 0 && x <= p.x * sx && y <= p.y * sy, `${s}: (${x}, ${y})`).toBe(true);
    expect([x % sx, (y * 2) % sy], `${s}: (${x}, ${y})`).toEqual([0, 0]);
  }
  const at = (p.pts ?? []).map(([x, y]) => `${x},${y}`), nm = (p.pts ?? []).flatMap((q) => (q[2] ? [q[2]] : []));
  expect([new Set(at).size, new Set(nm).size], s).toEqual([at.length, nm.length]);
}

export function checkT14(q0: Question): boolean | null {
  const q: Question = { ...q0, question: clean(q0.question), answer: clean(q0.answer), right: clean(q0.right), wrong: q0.wrong.map((w) => ({ option: clean(w.option), text: clean(w.text) })) };
  const s = q.question, p = q.pic as Plane | undefined, all = [q.answer, ...q.wrong.map((w) => w.option)];
  worked(q.right); q.wrong.forEach((w) => worked(w.text));
  expect(/undefined|NaN|\.\.|\b1 (?:units|hours|days|packs|crates|minutes|weeks)\b/.test(JSON.stringify([s, q.right, q.wrong])), JSON.stringify(q)).toBe(false);
  for (const o of all) expect(o.length, `${s}: ${o}`).toBeLessThan(32);
  if (p) { expect(p.kind, s).toBe("plane"); sound(p, s); }
  const pts = p?.pts ?? [], xy = (n: string): P => { const r = pts.find((z) => z[2]?.toLowerCase() === n.toLowerCase()); expect(r, `${s}: ${n}`).toBeDefined(); return [r![0], r![1]]; };
  const pt = (a: P) => pred(q, (o) => { const l = pairs(o); expect(l.length, o).toBe(1); return eq(l[0], a); });
  const letter = (ok: (a: P) => boolean) => pred(q, (o) => ok(xy(o.replace("Point ", ""))));
  const say = (a: string) => pred(q, (o) => o === a);
  let m: RegExpExecArray | null;

  // ---- 14.1.1 ----
  if (/red part of the coordinate plane/.test(s)) return say({ x: "The x-axis", y: "The y-axis", o: "The origin" }[p!.mark!]);
  if ((m = /^(?:What is the (\S+) of a coordinate plane|Which words tell what the (\S+) is)\?$/.exec(s))) return say(({ "x-axis": "The number line going across", "y-axis": "The number line going up", origin: "The point where the axes meet", "x-coordinate": "How far right a point is", "y-coordinate": "How far up a point is" } as Record<string, string>)[m[1] ?? m[2]]);
  if ((m = /What is (?:the|its) ([xy])-coordinate(?: of point A)?\?$/.exec(s))) return one(q, xy("A")[m[1] === "x" ? 0 : 1]);
  if (/^How many units (?:above|up from) the x-axis is point A\?$/.test(s)) return one(q, xy("A")[1]);
  if (/^How many units (?:to the right of the y-axis is point A|is point A from the y-axis)\?$/.test(s)) return one(q, xy("A")[0]);
  if ((m = /^(?:Which ordered pair names|Where is) point ([A-C])\?$/.exec(s))) return pt(xy(m[1]));
  if ((m = new RegExp(`^(?:Where on the coordinate plane is the point|Think of the point) ${PR}[?.]`).exec(s))) { const [x, y] = [Number(m[1]), Number(m[2])]; expect(x + y, s).toBeGreaterThan(0); return say(y === 0 ? "On the x-axis" : x === 0 ? "On the y-axis" : "On neither axis"); }
  if ((m = new RegExp(`^(?:What does the \\d+ in|You graph) ${PR}`).exec(s))) { const n = Number(/the (\d+) (?:in|for)/.exec(s)![1]), [x, y] = [Number(m[1]), Number(m[2])]; expect(x === y, s).toBe(false); expect([x, y], s).toContain(n); return say(`Go ${n} units ${n === x ? "right" : "up"}`); }
  if ((m = /(?:have the same|share their) ([xy])-coordinate/.exec(s))) { const i = m[1] === "x" ? 0 : 1; return pred(q, (o) => { const [a, b] = o.split(" and ").map(xy); return a[i] === b[i]; }); }
  if (/^How many units apart are points A and B\?$|^How long is the straight way from point A to point B, in units\?$/.test(s)) { const [a, b] = [xy("A"), xy("B")]; expect(a[0] === b[0] || a[1] === b[1], s).toBe(true); return one(q, way(a, b)); }
  if (/point A at|Point A is at/.test(s) && /Which is true\?$/.test(s)) { const [a, b] = pairs(s); return pred(q, (o) => (o === "They are the same point" ? eq(a, b) : o === "Point A is higher up" ? a[1] > b[1] : o === "Point B is higher up" ? b[1] > a[1] : o === "Point A is farther right" ? a[0] > b[0] : o === "Point B is farther right" ? b[0] > a[0] : (() => { throw new Error(o); })())); }
  if ((m = /^A point is (\d+) units to the right of the y-axis\. It is (twice|3 times|4 times) as far above the x-axis\. Which ordered pair names it\?$/.exec(s))) { const a = Number(m[1]); return pt([a, a * (m[2] === "twice" ? 2 : Number(m[2][0]))]); }
  if ((m = /^A point is (\d+) units above the x-axis\. It is (\d+) units farther from the y-axis than from the x-axis\. Which ordered pair names it\?$/.exec(s))) return pt([Number(m[1]) + Number(m[2]), Number(m[1])]);

  // ---- 14.1.2 ----
  const place = (o: string) => xy(o.replace(/^The /, ""));
  if ((m = new RegExp(`^The map shows a \\w+\\. (?:What is at|Which place has the ordered pair) ${PR}\\?$`).exec(s))) { const a: P = [Number(m[1]), Number(m[2])]; return pred(q, (o) => eq(place(o), a)); }
  if ((m = /^The map shows a \w+\. (?:Which ordered pair names the place of|Where is) the (\w+)\?$/.exec(s))) return pt(xy(m[1]));
  if ((m = /^(\w+) is at the (\w+) and walks (.+)\. At which point is \1 then\?$/.exec(s))) { const a = xy(m[2]), d = go(m[3]); return pt([a[0] + d[0], a[1] + d[1]]); }
  if ((m = /^(?:How do you get|Which way goes) from the (\w+) to the (\w+) on the grid lines\?$/.exec(s))) { const a = xy(m[1]), b = xy(m[2]); return pred(q, (o) => { const d = go(o); return eq([a[0] + d[0], a[1] + d[1]], b); }); }
  if ((m = /^(?:On the grid lines, how|\w+ walks on the grid lines\. How) many units is it from the (\w+) to the (\w+), and then to the (\w+)\?$/.exec(s))) return one(q, way(xy(m[1]), xy(m[2])) + way(xy(m[2]), xy(m[3])));
  if ((m = /^On the grid lines, which place is the (?:nearest to|fewest units from) the (\w+)\?$/.exec(s))) { const a = xy(m[1]), w = pts.map((z) => way(a, [z[0], z[1]])).filter((x) => x > 0), lo = Math.min(...w); expect(w.filter((x) => x === lo).length, s).toBe(1); return pred(q, (o) => way(a, place(o)) === lo); }
  if ((m = /^A new sign goes exactly halfway between the (\w+) and the (\w+)\. /.exec(s))) { const a = xy(m[1]), b = xy(m[2]); return pt([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); }

  // ---- 14.2.1 ----
  if (/^Which point (?:is at|shows the ordered pair) /.test(s)) { const [a] = pairs(s); return letter((b) => eq(a, b)); }
  if (/^How do you graph .+\? Start at the origin\.$|^You start at the origin\. Which way takes you to /.test(s)) { const [a] = pairs(s); return say(`${a[0]} right, then ${a[1]} up`); }
  if (/What is the mistake\?$/.test(s)) {
    const [a] = pairs(s), b = xy("P"), D: Record<string, P> = { "One unit too far right": [1, 0], "One unit too far up": [0, 1], "One unit too far left": [-1, 0], "One unit too low": [0, -1] };
    return pred(q, (o) => (o === "The numbers are switched" ? eq(b, [a[1], a[0]]) : eq(b, [a[0] + D[o][0], a[1] + D[o][1]])));
  }
  if (/^Points A, B, and C make a pattern\.|^From A to B to C, each step is the same\./.test(s)) { const [a, b, c] = ["A", "B", "C"].map(xy); expect([c[0] - b[0], c[1] - b[1]], s).toEqual([b[0] - a[0], b[1] - a[1]]); return pt([2 * c[0] - b[0], 2 * c[1] - b[1]]); }
  if (/three corners of a rectangle|^A rectangle has the corners A, B, and C\./.test(s)) { const l = ["A", "B", "C"].map(xy), odd = (i: 0 | 1) => { const v = l.map((z) => z[i]); return v.find((x) => v.filter((y) => y === x).length === 1)!; }; expect(new Set(l.map((z) => z[0])).size + new Set(l.map((z) => z[1])).size, s).toBe(4); return pt([odd(0), odd(1)]); }
  if ((m = /^(?:The whole triangle moves|Slide the whole triangle) (.+)\. Which ordered pair names the new corner ([A-C])\?$/.exec(s))) { const a = xy(m[2]), d = go(m[1]); expect(p!.loop!.map(String), s).toEqual(["A", "B", "C"].map(xy).map(String)); return pt([a[0] + d[0], a[1] + d[1]]); }
  if ((m = /^A rectangle has its corners at .+ What is its (perimeter|area), in (?:square )?units\?$/.exec(s))) { const l = pairs(s), w = way(l[0], l[1]), h = way(l[1], l[2]); expect([l.length, l[0][1] - l[1][1], l[1][0] - l[2][0], l[2][1] - l[3][1], l[3][0] - l[0][0]], s).toEqual([4, 0, 0, 0, 0]); return one(q, m[1] === "area" ? w * h : 2 * (w + h)); }

  // ---- 14.3.1 ----
  if ((m = /^The table shows (.+?)\. (.+)$/.exec(s))) {
    const r = m[2], t = p!.tab!, rows = t.rows as P[], row = (x: string) => rows.find((z) => z[0] === Number(x))!, noun = t.head[1].toLowerCase().replace("centimeters", "height").replace("inches", "height").replace("liters", "water").replace("gallons", "water");
    expect(m[1], s).toContain(noun); expect(m[1], s).toContain(`each ${t.head[0].toLowerCase()}`); expect(new Set(rows.map((z) => z[0])).size, s).toBe(5);
    const g = pts.map((z): P => [z[0], z[1]]), on = (a: P) => g.some((b) => eq(a, b));
    if (!p!.bare) expect([p!.xl, p!.yl], s).toEqual(t.head);
    if ((m = /^Which (?:ordered pair do you graph|point on a graph stands) for \w+ (\d+)\?$/.exec(r))) return pt(row(m[1]));
    if ((m = /^Which point of the graph is right for \w+ (\d+)\?$|^Which point shows \w+ (\d+) on the graph\?$/.exec(r))) { const a = row(m[1] ?? m[2]); return letter((b) => eq(a, b)); }
    if (/^One of its points is missing|is not on the graph yet\?$/.test(r)) { const no = rows.filter((a) => !on(a)); expect([no.length, g.length], s).toEqual([1, 4]); return pt(no[0]); }
    if (/^One point of the graph is wrong\./.test(r)) { const no = rows.filter((a) => !on(a)); expect([no.length, g.length], s).toEqual([1, 5]); expect(g.some((a) => a[0] === no[0][0] && a[1] !== no[0][1]), s).toBe(true); return pt(no[0]); }
    if (/^Use the graph to find the missing number\.$|^What number is missing\? Read it from the graph\.$/.test(r)) { expect([t.ask![1], g.length], s).toEqual([1, 5]); return one(q, g.find((a) => a[0] === rows[t.ask![0]][0])![1]); }
    if ((m = /^The y-axis has (\d+) equal spaces\. What is the least whole number each space can count, so that every point fits\?$/.exec(r))) return one(q, Math.ceil(Math.max(...rows.map((z) => z[1])) / Number(m[1])));
    if ((m = /^Each space of the y-axis stands for (\d+)\. How high does the point for \w+ (\d+) go\?$/.exec(r))) { const st = Number(m[1]), y = row(m[2])[1]; return pred(q, (o) => { const n = o.match(/\d+/g)!.map(Number); if (n.length === 2) expect(n[1] - n[0], o).toBe(st); n.forEach((x) => expect(x % st, o).toBe(0)); return (n.length === 2 ? (n[0] + n[1]) / 2 : n[0]) === y; }); }
    return null;
  }

  // ---- 14.3.2 ----
  if ((m = /^Pattern x: start at 0, add (\d+) each time\. Pattern y: start at 0, add (\d+) each time\. (.+)$/.exec(s))) {
    const [a, b] = [Number(m[1]), Number(m[2])], w = /the (\w+) numbers/.exec(m[3]);
    if (w && w[1] !== "same") { const n = ["first", "second", "third", "fourth", "fifth", "sixth"].indexOf(w[1]); expect(n, s).toBeGreaterThan(0); return pt([a * n, b * n]); }
    return pred(q, (o) => { const e = /^Each ([xy]) is (\d+) (times|more than) ([xy])$/.exec(o)!; expect(e, o).not.toBeNull(); return [1, 2, 3, 4].every((k) => { const v = { x: a * k, y: b * k }, L = v[e[1] as "x" | "y"], R = v[e[4] as "x" | "y"], n = Number(e[2]); return L === (e[3] === "times" ? n * R : n + R); }); });
  }
  if (/^Which rule /.test(s)) { const rows = p!.tab!.rows as P[]; expect(pts.map((z) => [z[0], z[1]]), s).toEqual(rows); return pred(q, (o) => rows.every(([x, y]) => rule(o)(x) === y)); }
  if (/the rule/i.test(s) && /y = /.test(s)) {
    const f = rule(s), t = p?.tab;
    if (/^Which ordered pair fits the rule|^You graph points with the rule/.test(s)) return pred(q, (o) => { const [[x, y]] = pairs(o); return f(x) === y; });
    if (/Which point does not follow it\?$|Which one does not\?$/.test(s)) return letter(([x, y]) => f(x) !== y);
    const [i, c] = t!.ask!, rows = t!.rows as P[]; rows.forEach(([x, y]) => expect(f(x), s).toBe(y));
    if (!p!.bare) { expect(pts.map((z) => [z[0], z[1]]), s).toEqual(rows.filter((_, k) => k !== i)); expect(c, s).toBe(1); return one(q, f(rows[i][0])); }
    if ((m = /What is y when x is (\d+)\?$/.exec(s))) { expect([c, rows[i][0]], s).toEqual([1, Number(m[1])]); return one(q, f(Number(m[1]))); }
    if (/^Complete the last row .+ What is y\?$/.test(s)) { expect([i, c], s).toEqual([rows.length - 1, 1]); return one(q, f(rows[i][0])); }
    if ((m = /What is x when y is (\d+)\?$|gives y = (\d+)\. What is x\?$/.exec(s))) { expect(c, s).toBe(0); const y = Number(m[1] ?? m[2]); return one(q, Array.from({ length: 100 }, (_, x) => x).find((x) => f(x) === y)!); }
    return null;
  }

  // ---- 14.4.1 ----
  if (p?.lns) {
    const L = p.lns[0].p, first = L[0][1], step = L[1][1] - first, at = (x: number) => first + step * x, un = p.yl!.toLowerCase(), xw = p.xl!.toLowerCase();
    if ((m = /^(\w+) rides a bike\. The graph shows how far \1 is from home\. When does \1 (rest|ride back toward home|ride the farthest in one hour)\?$/.exec(s))) {
      const d = L.slice(1).map((z, i) => z[1] - L[i][1]), big = Math.max(...d.map(Math.abs)), w = m[2]; L.forEach((z, i) => expect(z[0], s).toBe(i));
      const ok = (x: number) => (w === "rest" ? x === 0 : w === "ride back toward home" ? x < 0 : Math.abs(x) === big); expect(d.filter(ok).length, s).toBe(1);
      return pred(q, (o) => { const n = o.match(/\d+/g)!.map(Number); expect(n[1] - n[0], o).toBe(1); return ok(d[n[0]]); });
    }
    p.lns.forEach((l) => l.p.forEach((z, i) => expect(z, s).toEqual([i, l.p[0][1] + (l.p[1][1] - l.p[0][1]) * i])));
    if ((m = /^(\w+) and (\w+) go on in the same way\. How many more (\w+) does \1 (?:earn|read|ride) than \2 in (\d+) (\w+)\?$/.exec(s))) {
      expect([m[3], m[5]], s).toEqual([un, xw]); const r = (n: string) => p.lns!.find((l) => l.n === n)!.p[1][1]; expect(L[0][1] + p.lns[1].p[0][1], s).toBe(0); return one(q, (r(m[1]) - r(m[2])) * Number(m[4]));
    }
    expect(p.lns.length, s).toBe(1);
    if (/^Water flows into a pool at the same speed|^\w+ saves the same amount each week/.test(s)) { m = /after (\d+) (\w+)\?$/.exec(s)!; expect(first, s).toBeGreaterThan(0); expect(m[2], s).toBe(xw); expect(s, s).toContain(un); return one(q, at(Number(m[1]))); }
    expect(first, s).toBe(0); expect(/^The graph shows /.test(s), s).toBe(true);
    if (/What does the point \(\d+, \d+\) tell\?$/.test(s)) { const [[x, y]] = pairs(s); expect(at(x), s).toBe(y); return pred(q, (o) => { const e = /^(\d+) (\w+) in (\d+) (\w+)$/.exec(o)!; expect([e[2], e[4].replace(/s$/, "")], s).toEqual([un, xw.replace(/s$/, "")]); return Number(e[1]) === y && Number(e[3]) === x; }); }
    const u1 = xw.replace(/s$/, ""), r = s.slice(s.lastIndexOf(". ") + 2);
    if (new RegExp(`^How many ${un} .*each ${u1}\\?$`).test(r)) return one(q, step);
    if ((m = new RegExp(`^How many ${un} .*in (\\d+) ${xw}\\?$`).exec(r))) { const n = Number(m[1]); expect(n > L.length - 1, s).toBe(/It goes on in the same way/.test(s)); return one(q, at(n)); }
    if ((m = new RegExp(`^How many ${xw} .*\\b(\\d+) ${un}\\?$`).exec(r))) { const v = Number(m[1]); expect(L.some((z) => z[1] === v), s).toBe(true); return one(q, v / step); }
  }
  return null;
}
