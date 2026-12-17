// Math mode M9 (Grade 2): models of a strategy, drawn from the question's numbers so the test can read every number back:
// - open: an open number line with jumps of any size (make a ten, count on or back in chunks), each stop where its value
//   is, so a jump of 5 is longer than a jump of 2;
// - bar: a bar diagram (a tape diagram) of parts and a whole, one of them asked with a red question mark;
// - barCmp: two bars to compare, the bigger one on top, the difference marked beside the smaller one;
// - io: an input/output table (Topic 3): the rule on top, then a row of In numbers and a row of Out numbers;
// - col: a column addition (Topic 4; since Topic 10 three-digit, a new hundred over the hundreds), with the new tens over the tens, and the sum under the line, or the partial sums (tens, ones, sum) beside it;
//   with op "−" a column subtraction (Topic 6), a broken ten shown over the first number (its digits crossed out).
// The game's own style: paper card, purple ink outline, soft festival colors.
import { C, INK, S, S2 } from "./art-kit";

const card = (W: number, H: number) => `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
const svg = (W: number, H: number, label: string, s: string) => `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="${label}">${s}</svg>`;
const num = (x: number, y: number, t: string | number, size = 16, fill = INK) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${fill}">${t}</text>`;
/** A box with a red question mark, centered on (x, y) (big enough to read on a phone, M9 screenshots). */
const ask = (x: number, y: number): string => `<rect x="${x - 17}" y="${y - 17}" width="34" height="34" rx="5" fill="#ffffff" stroke="${C.red}" stroke-width="2.4"/>${num(x, y + 9, "?", 26, C.red)}`;
const ask_ = ask;
const sign = (k: number) => `${k > 0 ? "+" : "−"}${Math.abs(k)}`;

/** An open number line: a gold dot on `start`, then one jump for each step (forward to the right, back to the left), each
 * stop drawn where its value is. Every stop's number is written under it, except the end (a red question mark unless
 * `end`) and the stops of `hide`; `askStep` writes a red question mark over that jump instead of its size. */
export function open(start: number, steps: number[], end = false, askStep?: number, hide: number[] = []): string {
  const stops = steps.reduce((l, k) => [...l, l[l.length - 1] + k], [start]), lo = Math.min(...stops), hi = Math.max(...stops);
  // within 20 (Topics 1–2): every stop where its value is; past 20 (Topic 3, two-digit numbers): still in order, a
  // longer gap still longer, but a gap of 40 is not 20 times a gap of 2 (the line stays as wide as a phone)
  const vals = [...new Set(stops)].sort((p, q) => p - q), at = new Map<number, number>();
  // three-digit numbers (Topic 10): a long jump counts at most 20, so the line is shorter and its numbers bigger on a phone
  const cap = lo >= 100 ? 20 : 30;
  vals.forEach((v, i) => at.set(v, i ? at.get(vals[i - 1])! + 40 + 6 * Math.min(v - vals[i - 1], cap) : 40));
  const unit = Math.max(34, Math.min(44, 360 / Math.max(1, hi - lo))), wide = hi > 20, H = 152, y = 92;
  const x = (v: number) => (wide ? at.get(v)! : 40 + (v - lo) * unit), W = wide ? at.get(hi)! + 40 : (hi - lo) * unit + 80;
  let s = card(W, H) + `<path d="M14 ${y}H${W - 14}M22 ${y - 6}l-8 6l8 6M${W - 22} ${y - 6}l8 6l-8 6" fill="none" ${S2}/>`;
  steps.forEach((k, i) => {
    const a = x(stops[i]), b = x(stops[i + 1]), m = (a + b) / 2, d = k > 0 ? 1 : -1, top = Math.min(40, 16 + Math.abs(b - a) / 4);
    s += `<path d="M${a} ${y - 6}Q${m} ${y - top - 10} ${b} ${y - 7}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`
      + `<path d="M${b - d * 7} ${y - 15}L${b} ${y - 7}L${b - d} ${y - 17}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`
      + (i === askStep ? ask(m, y - top / 2 - 30) : num(m, y - top / 2 - 20, sign(k), 27, k > 0 ? "#2f5a9e" : "#a8322b"));
  });
  // a stop next to another one 1 apart gets a smaller number, so the two never touch
  const near = (i: number) => [i - 1, i + 1].some((j) => j >= 0 && j < stops.length && Math.abs(x(stops[j]) - x(stops[i])) < 40);
  stops.forEach((v, i) => {
    s += `<path d="M${x(v)} ${y - 8}V${y + 8}" ${S2}/>`;
    if (i === stops.length - 1) s += end ? num(x(v), y + 40, v, near(i) ? 26 : 30) : ask(x(v), y + 31);
    else if (!hide.includes(i)) s += num(x(v), y + 40, v, near(i) ? 26 : 30);
  });
  s += `<circle cx="${x(start)}" cy="${y}" r="6" fill="${C.gold}" ${S2} stroke-width="1.6"/>`;
  const label = `An open number line: it starts at ${start}, then ${steps.map((k, i) => (i === askStep ? "a jump of an unknown size" : `a jump of ${sign(k)}`)).join(", ")}; ${end ? `it ends at ${stops[stops.length - 1]}` : "the end is a question mark"}.`;
  return svg(W, H, label, s);
}

const FILL = ["#f6d55c", "#9fc5ef", "#f4b0a6", "#a9d6a0"];
/** A bar diagram: the whole on top (one long bar), the parts under it (one bar cut into parts, a bigger value a longer part);
 * `ask`: the part asked (its index), or -1 for the whole. */
export function bar(parts: number[], ask_: number): string {
  // each part at least 50 wide (its number or question mark fits), the rest shared by size
  const total = parts.reduce((a, b) => a + b, 0), L = Math.max(260, Math.min(360, total * 15)), W = L + 36, h = 46, y2 = 14 + h + 10, H = y2 + h + 14, x0 = 18, min = 50;
  let s = card(W, H);
  s += `<rect x="${x0}" y="14" width="${L}" height="${h}" rx="5" fill="#efe2c4" ${S2}/>` + (ask_ === -1 ? ask(x0 + L / 2, 14 + h / 2) : num(x0 + L / 2, 14 + h / 2 + 10, total, 28));
  let x = x0;
  parts.forEach((p, i) => {
    const w = min + ((L - min * parts.length) * p) / total;
    s += `<rect x="${x}" y="${y2}" width="${w}" height="${h}" fill="${FILL[i % 4]}" ${S2}/>` + (ask_ === i ? ask(x + w / 2, y2 + h / 2) : num(x + w / 2, y2 + h / 2 + 10, p, 28));
    x += w;
  });
  const said = parts.map((p, i) => (i === ask_ ? "a part with a question mark" : `a part of ${p}`)).join(", ");
  return svg(W, H, `A bar diagram: the whole is ${ask_ === -1 ? "a question mark" : total}; the parts are ${said}.`, s);
}

/** Two bars to compare: the bigger one on top, the smaller one under it, the difference as a dashed box beside the
 * smaller one; `ask`: which number is the question mark. The names are written before the bars. */
export function barCmp(big: number, small: number, ask_: "big" | "small" | "diff", names: [string, string]): string {
  // the smaller bar and the difference at least 50 wide each (their numbers fit), the rest by size
  const min = 50, nw = 60, x0 = nw + 12, L = Math.max(260, Math.min(360, big * 15)), l = min + ((L - 2 * min) * small) / big, W = x0 + L + 18, h = 46, y2 = 14 + h + 10, H = y2 + h + 14;
  let s = card(W, H);
  s += `<text x="${nw}" y="${14 + h / 2 + 9}" text-anchor="end" font-size="24" font-weight="700" fill="${INK}">${names[0]}</text>`
    + `<text x="${nw}" y="${y2 + h / 2 + 9}" text-anchor="end" font-size="24" font-weight="700" fill="${INK}">${names[1]}</text>`;
  s += `<rect x="${x0}" y="14" width="${L}" height="${h}" rx="4" fill="${FILL[1]}" ${S2}/>` + (ask_ === "big" ? ask(x0 + L / 2, 14 + h / 2) : num(x0 + L / 2, 14 + h / 2 + 10, big, 28));
  s += `<rect x="${x0}" y="${y2}" width="${l}" height="${h}" rx="4" fill="${FILL[0]}" ${S2}/>` + (ask_ === "small" ? ask(x0 + l / 2, y2 + h / 2) : num(x0 + l / 2, y2 + h / 2 + 10, small, 28));
  s += `<rect x="${x0 + l}" y="${y2}" width="${L - l}" height="${h}" rx="4" fill="#ffffff" stroke="${INK}" stroke-width="1.8" stroke-dasharray="4 3"/>`
    + (ask_ === "diff" ? ask(x0 + l + (L - l) / 2, y2 + h / 2) : num(x0 + l + (L - l) / 2, y2 + h / 2 + 10, big - small, 26, "#a8322b"));
  const say = (w: string, v: number) => (ask_ === w ? "a question mark" : String(v));
  return svg(W, H, `Two bars to compare: ${names[0]} ${say("big", big)}, ${names[1]} ${say("small", small)}, the difference ${say("diff", big - small)}.`, s);
}

/** An input/output table: "Rule: add 23" on top (a blank when the rule is to be found), then the In row and the Out row;
 * `ask`: the cell with a red question mark (row and column). `op` "−" (Topic 5): "Rule: subtract 23", and a rule to be
 * found is a blank alone, so the picture does not tell whether to add or take away. `op` "÷" (Grade 4 Topic 5): "Rule:
 * divide by 6" (a blank after "divide by" when the rule is to be found), numbers with commas, cells as wide as they need. */
export function io(rule: number | undefined, ins: number[], outs: number[], ask?: ["in" | "out", number], op?: "−" | "÷" | "×"): string {
  // Grade 4 Topic 14 adds "×" (multiply by), drawn like "÷": numbers with commas, columns as wide as they need
  const mu = op === "×", dv = op === "÷" || mu, say = (v: number) => (dv ? v.toLocaleString("en-US") : String(v));
  const k = ins.length, lw = 64, cw = dv ? Math.max(60, 15 * Math.max(...[...ins, ...outs].map((v) => say(v).length)) + 18) : 60, rh = 48, top = 52, W = lw + k * cw + 24, H = top + 2 * rh + 14, x0 = 12;
  let s = card(W, H) + `<text x="${x0 + 4}" y="34" font-size="22" font-weight="700" fill="${INK}">Rule:${mu ? ` multiply by ${rule ?? ""}` : dv ? ` divide by ${rule ?? ""}` : op && rule === undefined ? "" : op ? ` subtract ${rule}` : ` add ${rule ?? ""}`}</text>`;
  if (rule === undefined) s += `<path d="M${x0 + (mu ? 170 : dv ? 142 : op ? 72 : 118)} 38h44" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`;
  (["in", "out"] as const).forEach((row, r) => {
    const y = top + r * rh, l = row === "in" ? ins : outs;
    s += `<rect x="${x0}" y="${y}" width="${lw}" height="${rh}" fill="#efe2c4" ${S2}/>` + num(x0 + lw / 2, y + rh / 2 + 8, row === "in" ? "In" : "Out", 21);
    l.forEach((v, c) => {
      const cx = x0 + lw + c * cw;
      s += `<rect x="${cx}" y="${y}" width="${cw}" height="${rh}" fill="${FILL[r]}55" ${S2}/>` + (ask && ask[0] === row && ask[1] === c ? ask_(cx + cw / 2, y + rh / 2) : num(cx + cw / 2, y + rh / 2 + 9, say(v), 25));
    });
  });
  const said = ins.map((v, c) => `in ${ask && ask[0] === "in" && ask[1] === c ? "a question mark" : say(v)}, out ${ask && ask[0] === "out" && ask[1] === c ? "a question mark" : say(outs[c])}`).join("; ");
  return svg(W, H, `An input and output table, the rule: ${mu ? `multiply by ${rule ?? "an unknown number"}` : dv ? `divide by ${rule ?? "an unknown number"}` : op ? (rule === undefined ? "not shown" : `subtract ${rule}`) : `add ${rule ?? "an unknown number"}`}; ${said}.`, s);
}

/** A column addition (Topic 4): the numbers one under another, tens under tens and ones under ones (T and O on top, H
 * too when a number has 3 digits), + before the last one, a line, then the rows under it. `below`: the sum alone, or the
 * partial sums (the tens, the ones, then their total after a second line, labeled); an empty list leaves the answer row
 * blank. `carry`: the small number over the tens (the new tens), or "?". Every "?" is a red box. `op` "−" (Topic 6): a
 * column subtraction of two numbers; `trade`: a ten broken, the first number's tens and ones digits crossed out and the
 * new tens and the new ones (13) written over them, either one "?". */
export function col(nums: number[], carry?: number | "?", below: (number | "?")[] = ["?"], op?: "−", trade?: [number | "?", number | "?"], carryH?: number | "?"): string {
  const part = below.length === 3, big = !part && nums.some((v) => v >= 100), sh = big ? 34 : 0; // Topic 10: three-digit numbers move right of the sign
  const cw = 34, xs = 30, xO = 112 + sh, xT = xO - cw, xH = xT - cw, rh = nums.length > 3 ? 36 : 42;
  const wide = [...nums, ...below].some((v) => typeof v === "number" && v >= 100), W = part ? (wide ? 336 : 300) : 150 + sh;
  let y = 32;
  let s = num(xT, y, "T", 18, "#7a5a3a") + num(xO, y, "O", 18, "#7a5a3a") + (wide ? num(xH, y, "H", 18, "#7a5a3a") : "");
  y += carry === undefined && carryH === undefined && !trade ? 8 : 34;
  if (trade) {
    const [t, o] = trade, sm = (x: number, w: number) => `<rect x="${x - w / 2}" y="${y - 31}" width="${w}" height="26" rx="4" fill="#ffffff" stroke="${C.red}" stroke-width="2.2"/>${num(x, y - 11, "?", 20, C.red)}`;
    s += t === "?" ? sm(xT, 26) : num(xT, y - 8, t, 24, "#2f5a9e");
    s += o === "?" ? sm(xO + 2, 32) : num(xO + 2, y - 8, o, 24, "#2f5a9e");
  }
  if (carry === "?") s += `<rect x="${xT - 13}" y="${y - 31}" width="26" height="26" rx="4" fill="#ffffff" stroke="${C.red}" stroke-width="2.2"/>${num(xT, y - 11, "?", 20, C.red)}`;
  else if (carry !== undefined) s += num(xT, y - 10, carry, 20, "#2f5a9e");
  // Topic 10: the new hundred over the hundreds, the same way
  if (carryH === "?") s += `<rect x="${xH - 13}" y="${y - 31}" width="26" height="26" rx="4" fill="#ffffff" stroke="${C.red}" stroke-width="2.2"/>${num(xH, y - 11, "?", 20, C.red)}`;
  else if (carryH !== undefined) s += num(xH, y - 10, carryH, 20, "#2f5a9e");
  /** A number written digit by digit, its ones at x. */
  const write = (v: number, yy: number, fill = INK, x = xO) => String(v).split("").reverse().map((d, i) => num(x - i * cw, yy, d, 30, fill)).join("");
  const box = (yy: number, n: number, x = xO) => { const w = 18 + n * cw, l = x + 17 - w; return `<rect x="${l}" y="${yy - 31}" width="${w}" height="38" rx="5" fill="#ffffff" stroke="${C.red}" stroke-width="2.4"/>${num(l + w / 2, yy - 3, "?", 26, C.red)}`; };
  const slash = (x: number, yy: number) => `<path d="M${x - 11} ${yy + 3}L${x + 11} ${yy - 25}" stroke="${C.red}" stroke-width="2.6" stroke-linecap="round"/>`;
  nums.forEach((v, i) => { y += rh; s += write(v, y) + (i === nums.length - 1 ? num(xs, y, op ?? "+", 30) : "") + (i === 0 && trade ? slash(xT, y) + slash(xO, y) : ""); });
  const line = (yy: number, a = xs - 14, b = xO + 22) => `<path d="M${a} ${yy}H${b}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
  y += 14; s += line(y);
  const labels = ["tens", "ones", "sum"];
  if (part) {
    // the partial sums beside the column: tens, ones, a line, then the sum (the label says it is the sum)
    const xP = wide ? 306 : 272, top = 32 + (carry === undefined ? 8 : 34);
    s += `<path d="M162 ${top + 8}V${y}" stroke="#d9c9a8" stroke-width="2"/>`;
    let yy = top;
    below.forEach((v, i) => {
      if (i === 2) { yy += 10; s += line(yy, 172, xP + 22); }
      yy += 42;
      s += `<text x="168" y="${yy - 6}" font-size="18" fill="#7a5a3a">${labels[i]}</text>`;
      s += v === "?" ? box(yy, wide ? 3 : 2, xP) : write(v, yy, i < 2 ? "#5a3f8a" : INK, xP);
    });
    y = Math.max(y, yy);
  } else {
    below.forEach((v) => { y += rh; s += v === "?" ? box(y, wide ? 3 : 2) : write(v, y); });
    if (!below.length) y += 12;
  }
  const H = y + 16;
  const said = below.map((v, i) => `${part ? `${labels[i]} ` : ""}${v === "?" ? "a question mark" : v}`).join(", ");
  const what = op ? `A column subtraction: ${nums.join(" minus ")}${trade ? `, a ten broken: over the tens ${trade[0] === "?" ? "a question mark" : trade[0]}, over the ones ${trade[1] === "?" ? "a question mark" : trade[1]}` : ""}` : `A column addition: ${nums.join(" plus ")}${carry === undefined ? "" : `, ${carry === "?" ? "a question mark" : carry} over the tens`}${carryH === undefined ? "" : `, ${carryH === "?" ? "a question mark" : carryH} over the hundreds`}`;
  return svg(W, H, `${what}; ${part ? "beside it" : "under the line"}: ${said || "nothing yet"}.`, card(W, H) + s);
}

/** Grade 2 Topic 14: a number line with equal spaces from `from` to `to` (a tick for every number, the tens numbered),
 * a gold dot on `start`, then one jump for each step drawn to scale (forward to the right, back to the left, its size
 * over it), the number of each stop under it in blue, the end a red question mark unless `end`; `askStep` puts a red
 * question mark over that jump instead of its size. */
export function nline(from: number, to: number, start: number, steps: number[], end = false, askStep?: number): string {
  const span = to - from, u = Math.max(9, Math.min(20, 440 / span)), big = span > 30, x0 = 34, W = x0 + span * u + 34, y = 124;
  const x = (n: number) => x0 + (n - from) * u, stops = steps.reduce((l, k) => [...l, l[l.length - 1] + k], [start]);
  let body = `<path d="M14 ${y}H${W - 14}M22 ${y - 6}l-8 6l8 6M${W - 22} ${y - 6}l8 6l-8 6" fill="none" ${S2}/>`;
  for (let n = from; n <= to; n++) {
    const ten = n % 10 === 0, five = n % 5 === 0;
    body += `<path d="M${x(n)} ${y - (ten ? 10 : five ? 7 : 5)}V${y + (ten ? 10 : five ? 7 : 5)}" stroke="${INK}" stroke-width="${ten ? 2.2 : 1.3}"/>`;
    if (ten) body += num(x(n), y + 38, n, big ? 30 : 26);
  }
  // jump sizes over the arcs; a label too close to the one before it goes higher
  let prev = -1e9, lift = 0;
  steps.forEach((k, i) => {
    const a = x(stops[i]), b = x(stops[i + 1]), m = (a + b) / 2, d = k > 0 ? 1 : -1, top = Math.min(44, 14 + Math.abs(b - a) / 4);
    lift = Math.abs(m - prev) < 48 ? lift + 32 : 0; prev = m;
    body += `<path d="M${a} ${y - 6}Q${m} ${y - top - 12} ${b} ${y - 7}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`
      + `<path d="M${b - d * 7} ${y - 15}L${b} ${y - 7}L${b - d} ${y - 17}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`
      + (i === askStep ? ask(m, y - top - 30 - lift) : num(m, y - top - 14 - lift, sign(k), big ? 32 : 28, k > 0 ? "#2f5a9e" : "#a8322b"));
  });
  // the stops: a ten is already written under the line; the other stops in blue under it, a close one a row lower
  let last = -1e9, row = 0, low = 0;
  stops.forEach((v, i) => {
    body += `<circle cx="${x(v)}" cy="${y}" r="${i ? 4.5 : 6.5}" fill="${i ? INK : C.gold}" ${S2} stroke-width="1.4"/>`;
    const isEnd = i === stops.length - 1;
    if (!isEnd && v % 10 === 0) return;
    row = Math.abs(x(v) - last) < 46 ? row + 1 : 0; last = x(v); low = Math.max(low, row);
    if (isEnd && !end) body += ask_(x(v), y + 70 + 36 * row);
    else body += num(x(v), y + 80 + 36 * row, v, big ? 32 : 28, "#2f5a9e");
  });
  const H = y + 96 + 36 * low;
  const label = `A number line from ${from} to ${to} with a tick for every number: it starts at ${start}, then ${steps.map((k, i) => (i === askStep ? "a jump of an unknown size" : `a jump of ${sign(k)}`)).join(", ")}; ${end ? `it ends at ${stops[stops.length - 1]}` : "the end is a question mark"}.`;
  return svg(W, H, label, card(W, H) + body);
}
