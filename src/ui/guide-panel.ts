// Mr. Lin's panel (Step I phase C4, owner 25–26 Nov 2026): the guide's popup on the right (on phones held upright, the
// lower panel), covering the zoomed square and the die. It tells the story of a person's turn (never for robots) and
// holds every choice: its buttons name their action. It shows only after the pieces have stopped moving. Step I phase F
// (owner, 27 Nov 2026): it stays until one of its own buttons is tapped (a story or a tip: "I understand") and the game
// waits; "Roll die" is never in it, only in the action area (game time, not talking time).
// Phase C7 (owner, 26 Nov 2026): his figure is the owner's own picture (src/assets/guide/mr-lin.webp, the white
// background taken out), in a round medallion at the top right, his name on its left (owner, 26 Nov 2026), breathing gently (still with "reduce motion").
// Audit of 27 Nov 2026 (D1–D3): where there is room, the panel also shows the picture of what he speaks about (the
// square, the area, Home, the tree, the boat: the game's own pictures) and his words are larger, so a big panel is never
// half empty; his words are his quote at every size where it fits, also when the panel covers the whole screen, and
// also when his words are a question.
import { esc } from "../render/html";
import face from "../assets/guide/mr-lin.webp";

export interface GuideButton {
  label: string;
  value: string;
  primary?: boolean;
  /** In a grid of buttons (`grid`): how many columns it takes (M4, "14 or older"). */
  span?: number;
  /** In a grid of buttons: under the grid, in a row of their own that never scrolls ("A new nickname", "Back"). */
  foot?: boolean;
  /** Checks the text box first (`field`): the panel stays open, with the note, while it is not right. */
  submit?: boolean;
}

/** A text box in his panel (M4, the nickname): its label, its longest length, and what is wrong with a text (or null). */
export interface GuideField {
  label: string;
  max: number;
  check: (text: string) => string | null;
}

export interface GuideContent {
  title?: string;
  /** The picture of what he speaks about (inline SVG), shown where there is room. */
  art?: string;
  /** Mr. Lin's words (our own text, HTML allowed). */
  text?: string;
  /** What happens, in plain words (e.g. "Without the card: back 18 squares."). */
  outcome?: string;
  tone?: "good" | "bad" | "";
  /** The question of a choice. */
  question?: string;
  /** The question is his own words (at Home and at the fallen tree, owner 26–27 Nov 2026): it goes inside his quote,
   * after his story. */
  says?: boolean;
  buttons?: GuideButton[];
  /** Many short buttons (M4: the ages, the nicknames): a grid instead of a row. */
  grid?: "ages" | "names";
  field?: GuideField;
  /** A check mark under his words (owner, 16 Dec 2026: "Don't show this again"); read `ticked` after the answer. */
  tick?: string;
}

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export class GuidePanel {
  private el: HTMLElement | null = null;
  private done: ((v: string) => void) | null = null;
  private field: GuideField | null = null;
  /** What was written in the text box when its button was pressed. */
  text = "";
  /** Whether the check mark (`tick`) was ticked when a button was pressed. */
  ticked = false;

  /**
   * `host`: the panel it covers (the zoomed square, the die and the action area). `wide`: the whole game screen, for
   * small screens where his words do not fit in `host` (a folded phone, a small phone, a phone held sideways): then the
   * panel covers everything, so nothing has to scroll.
   */
  private readonly onResize = () => this.fit();

  constructor(private readonly host: HTMLElement, private readonly name: string, private readonly wide?: HTMLElement) {
    addEventListener("resize", this.onResize);
  }

  /** The game screen goes: stop listening to the window (audit, B10). */
  dispose(): void {
    removeEventListener("resize", this.onResize);
  }

  /**
   * In its own panel if the words fit there, else over the whole game screen. Step I phase F (owner, 27 Nov 2026): where
   * there is room, his words read as his quote (a card with quote marks), smaller when space is short, plain when the
   * quote would not fit; nothing ever scrolls for it.
   */
  private fit(): void {
    const el = this.el, back = el?.parentElement;
    if (!el || !back) return;
    const body = back.querySelector<HTMLElement>(".gp-body")!, over = () => body.scrollHeight > body.clientHeight + 2;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const art = !!el.querySelector(".gp-art"), quote = !!el.querySelector(".gp-text");
    // the best that fits: picture and quote, picture and small quote, a small picture and small quote (M5: a phone held
    // upright keeps the picture instead of an empty panel), quote, small quote, picture and plain words, plain
    const tries: [boolean, "" | "gp-quote" | "small", boolean?][] = [[true, "gp-quote"], [true, "small"], [true, "small", true], [false, "gp-quote"], [false, "small"], [true, ""], [false, ""]];
    const place = (): boolean => {
      for (const [pic, q, mini] of tries) {
        if (pic && !art) continue;
        if (q && !(quote && body.clientWidth > 17 * rem)) continue;
        el.classList.toggle("gp-noart", !pic);
        el.classList.toggle("gp-miniart", !!mini);
        el.classList.toggle("gp-quote", !!q);
        el.classList.toggle("small", q === "small");
        if (!over()) return true;
      }
      return false;
    };
    // A text box being written in: the panel stays where it is. Moving it would take the cursor out of the box, and a
    // phone would close its keyboard at once (owner, 30 Dec 2026: the nickname could not be written on Android).
    const field = el.querySelector(".gp-field input");
    if (field && field === document.activeElement) {
      place();
      this.fade();
      return;
    }
    // with a text box on a touch screen: the whole game screen from the start, so there is room above the keyboard
    const whole = !!field && matchMedia("(any-pointer: coarse)").matches;
    if (this.wide) {
      const home = whole ? this.wide : this.host;
      back.classList.toggle("gp-wide", whole);
      if (back.parentElement !== home) home.append(back);
    }
    if (!place() && this.wide && !whole) {
      back.classList.add("gp-wide"); // the whole game screen; the quote is tried again there (audit, D2)
      this.wide.append(back);
      place();
    }
    this.fade();
  }

  /** Many buttons in a grid that scrolls (M4, the nicknames): a soft paper fade at its bottom while more are below. */
  private fade(): void {
    const g = this.el?.querySelector<HTMLElement>(".gp-cells");
    g?.classList.toggle("more", g.scrollTop + g.clientHeight < g.scrollHeight - 2);
  }

  /** Opens the panel (replacing what it showed). Resolves with the button pressed, or "replaced". */
  show(c: GuideContent): Promise<string> {
    this.close();
    const el = (this.el = document.createElement("section"));
    el.className = `guide-panel ${c.tone ?? ""}`;
    el.setAttribute("role", c.buttons?.length ? "alertdialog" : "dialog");
    el.setAttribute("aria-live", "polite");
    el.setAttribute("aria-label", this.name);
    el.innerHTML = `
      <header class="gp-head"><p class="gp-name">${esc(this.name)}</p><div class="gp-face" aria-hidden="true"><img src="${face}" alt=""></div></header>
      <div class="gp-body">${c.art ? `<div class="gp-art" aria-hidden="true">${c.art}</div>` : ""}<div class="gp-words">
        ${c.title ? `<h2 class="gp-title">${c.title}</h2>` : ""}
        ${c.text ? `<p class="gp-text">${c.text}${c.question && c.says ? `<span class="gp-says">${c.question}</span>` : ""}</p>` : ""}
        ${c.outcome ? `<p class="gp-outcome">${c.outcome}</p>` : ""}
        ${c.question && !(c.text && c.says) ? `<p class="${c.text ? "gp-question" : "gp-text"}">${c.question}</p>` : "" /* his question alone is his quote (D3) */}
        ${c.field ? `<label class="gp-field"><span>${esc(c.field.label)}</span><input type="text" maxlength="${c.field.max}" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done"></label><p class="gp-note" role="alert" hidden></p>` : ""}
        ${c.tick ? `<label class="gp-tick"><input type="checkbox"><span>${esc(c.tick)}</span></label>` : ""}
      </div></div>
      <div class="gp-buttons${c.grid ? ` gp-grid gp-${c.grid}` : ""}"></div>`;
    // owner, 26 Nov 2026: a little space around it, so it reads as a popup; the space is a dark backdrop, so what is
    // behind does not show through
    const back = document.createElement("div");
    back.className = "gp-back";
    back.append(el);
    this.host.append(back);
    this.fit();
    if (!reduced()) el.animate([{ opacity: 0, transform: "translateY(.75rem)" }, { opacity: 1, transform: "none" }], { duration: 240, easing: "ease-out" });
    const p = new Promise<string>((r) => (this.done = r));
    this.field = c.field ?? null;
    this.text = "";
    this.ticked = false;
    const tick = el.querySelector<HTMLInputElement>(".gp-tick input");
    if (tick) tick.onchange = () => (this.ticked = tick.checked);
    if (c.buttons?.length) void this.buttons(c.buttons);
    const input = el.querySelector<HTMLInputElement>(".gp-field input");
    if (input) {
      input.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); el.querySelector<HTMLButtonElement>("[data-submit]")?.click(); } };
      input.oninput = () => { const n = el.querySelector<HTMLElement>(".gp-note")!; if (!n.hidden) { n.hidden = true; this.fit(); } };
      input.focus({ preventScroll: true });
    }
    this.fit();
    return p;
  }

  /** Puts buttons in the open panel; resolves with the one pressed (or "replaced"). Null when the panel is closed. */
  buttons(list: GuideButton[]): Promise<string> | null {
    const el = this.el;
    if (!el) return null;
    const row = el.querySelector(".gp-buttons")!;
    const p = new Promise<string>((r) => {
      const prev = this.done;
      this.done = (v) => { prev?.(v); r(v); };
    });
    const make = (b: GuideButton): HTMLButtonElement => {
      const btn = document.createElement("button");
      btn.textContent = b.label; // plain text (S3)
      btn.className = b.primary || list.length === 1 ? "primary big" : "big";
      if (b.span) btn.style.gridColumn = `span ${b.span}`;
      if (b.submit) btn.dataset.submit = "";
      btn.onclick = () => (b.submit ? this.submit(b.value) : this.answer(b.value));
      return btn;
    };
    if (row.classList.contains("gp-grid")) {
      // a grid (it scrolls when there are many), and under it the row of the buttons that are always in view (M4)
      const grid = document.createElement("div"), foot = document.createElement("div");
      grid.className = "gp-cells";
      foot.className = "gp-foot";
      grid.append(...list.filter((b) => !b.foot).map(make));
      foot.append(...list.filter((b) => b.foot).map(make));
      row.replaceChildren(grid, ...(foot.childElementCount ? [foot] : []));
      grid.onscroll = () => this.fade();
    } else row.replaceChildren(...list.map(make));
    if (!el.querySelector(".gp-field")) row.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });
    this.fit();
    return p;
  }

  get open(): boolean {
    return !!this.el;
  }

  close(): void {
    const d = this.done;
    this.el?.parentElement?.remove();
    this.el = null;
    this.done = null;
    d?.("replaced");
  }

  /** The text box's button: its text is checked; a problem is shown under the box and the panel stays. */
  private submit(v: string): void {
    const el = this.el, input = el?.querySelector<HTMLInputElement>(".gp-field input");
    if (!el || !input || !this.field) return this.answer(v);
    const why = this.field.check(input.value);
    if (why) {
      const n = el.querySelector<HTMLElement>(".gp-note")!;
      n.textContent = why; // plain text (S3)
      n.hidden = false;
      this.fit();
      input.focus({ preventScroll: true });
      n.scrollIntoView({ block: "nearest" }); // a short screen (a phone with its keyboard open): the note stays in view
      return;
    }
    this.text = input.value;
    this.answer(v);
  }

  private answer(v: string): void {
    const d = this.done;
    this.el?.parentElement?.remove();
    this.el = null;
    this.done = null;
    d?.(v);
  }
}
