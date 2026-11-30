// The Android app (Step 8, docs/prompts/Step8_android_app.md, owner approved 16 Oct 2026). As in the owner's KAJ app, the
// app serves the game's own files from inside the APK at https://appassets.androidplatform.net/assets/index.html, so it
// needs no internet and no permission. That address is how the game knows it is inside the app (B1): only there do the
// app-only parts run, so the web version stays exactly as it is.

/** The address the app serves the game from (MainActivity, `WebViewAssetLoader`). */
export const APP_HOST = "appassets.androidplatform.net";

/** Whether the game runs inside the Android app. */
export const inApp = (host: string = location.hostname): boolean => host === APP_HOST;

/**
 * B2, the Android Back button (owner: as in KAJ). The app calls `window.dgmBack()`: a full page on top (Math
 * Quizzes, How to play) closes first, as with its own Back or Skip (audit of 27 Nov 2026); on the game
 * screen it shows the existing "Leave this game?" popup, the same as the Leave button (true: the page took it);
 * anywhere else the page does not take it (false) and the app closes.
 */
export function back(doc: Pick<Document, "querySelector"> = document): boolean {
  if (doc.querySelector(".math-layer")) return true; // Mr. Lin is asking (a new nickname in Math Quizzes): his buttons answer
  // a quiz is open (from the Quizzes page or in a game): Back is its "Dismiss quiz", which asks first ("Stop the quiz?")
  const quiz = doc.querySelector(".quiz");
  if (quiz) { if (!doc.querySelector(".qz-warn")) doc.querySelector<HTMLButtonElement>(".quiz .qz-stop")?.click(); return true; }
  // the page's own Back (Math Quizzes has "New nickname" beside it: Back is .r-back)
  // the Gifts open over Math Quizzes (M7): the page on top answers first
  const page = doc.querySelector<HTMLButtonElement>(".gifts .page-top .r-back") ?? doc.querySelector<HTMLButtonElement>(".page .page-top .r-back, .howto .g-skip");
  if (page) { page.click(); return true; }
  const leave = doc.querySelector<HTMLButtonElement>(".game .leave");
  if (!leave) return false;
  if (!doc.querySelector('.pop[aria-label="Leave this game?"]:not([hidden])')) leave.click(); // already shown: once is enough
  return true;
}
