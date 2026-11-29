// The app: start screen → game screen → "Play again" or a new game.
import "@fontsource/patrick-hand";
import "./ui/app.css";
import { GameScreen, type Setup } from "./ui/app";
import type { SavedGame } from "./ui/save";
import { guideSeen, showGuide } from "./ui/guide";
import { showSetup } from "./ui/setup";
import { mathAsked, mathOn, setMathAsked, setMathOn } from "./math/progress";
import { askMathMode, meetPlayers } from "./ui/math-mode";
import { back, inApp } from "./ui/android";
import { startWindowsApp, windowsApp } from "./ui/windows";
import { dropWinTimes } from "./ui/records-page";

const root = document.querySelector<HTMLElement>("#app")!;
let last: Setup | null = null;

/** A new game, or a saved one continued (U1). */
async function play(s: Setup, resume?: SavedGame): Promise<void> {
  last = s; // "Back" keeps the players just chosen
  // Math mode (M4): each new game, every person at the table picks their nickname first; "Back" returns to the start
  // screen. A continued game keeps the nicknames it was saved with.
  if (!resume) {
    const nicks = mathOn() ? await meetPlayers(s.computer) : undefined;
    if (nicks === null) return menu();
    s = { players: s.players, computer: s.computer, ...(nicks ? { nicks } : {}) };
  }
  last = s;
  new GameScreen(root, s, (again) => (again ? void play(s) : menu()), resume);
}

function menu(): void {
  showSetup(root, last, (s, resume) => void play(s, resume));
}

/** Math mode (M4): asked once on this device, before the start screen. */
async function firstMath(): Promise<void> {
  if (mathAsked()) return;
  // "Yes" switches Math mode on for everyone (owner, 29 Nov 2026); the nicknames are asked after "Let's go!"
  if (await askMathMode()) setMathOn(true);
  setMathAsked();
}

// M6: the win times of Step I phase E are no longer kept; any left on this device are taken off.
dropWinTimes();

// The first time on this device: the short "How to play" guide, then the Math mode question, then the start screen.
document.fonts.load('100px "Patrick Hand"').finally(() => void (guideSeen() ? Promise.resolve() : showGuide()).then(firstMath).then(menu));

// The Android app (Step 8): its Back button asks the page first (B2). Not on the web.
if (inApp()) (window as Window & { dgmBack?: () => boolean }).dgmBack = () => back();

// The Windows app: Esc works like the Android Back button, F11 is full screen. Not on the web or Android.
const windows = windowsApp();
if (windows) startWindowsApp(windows);

// Offline (Step 7): only in the built game, so development always shows the latest code. Works without it too.
// Not in the Android or Windows app (B3): its files are already on the device, and a worker could keep an old version.
if (import.meta.env.PROD && "serviceWorker" in navigator && !inApp() && !windows) {
  navigator.serviceWorker.register("./sw.js").then(() => navigator.serviceWorker.ready).then((r) => {
    const files = performance.getEntriesByType("resource").map((e) => e.name).filter((u) => u.startsWith(location.origin));
    r.active?.postMessage({ cache: files });
  }).catch(() => {});
}
