# How we update the apps (Microsoft Store and Google Play)

Owner's rule, 30 Dec 2026: these steps are **obligatory for every session**. They are the steps used for version 2.0
(Windows, and Android up to the signed bundle) and for Android 1.1.0. No session guides the owner through an app
update before reading this whole file, and no session replaces these steps with its own.

## How to work with the owner

- One step per message, then wait for "done". Short, plain words, few tokens.
- The new version comes first; store texts and pictures come last. Order: Microsoft first, then Android.
- Do not ask what this file, the other notes or the earlier sessions already answer. The images are all made with AI,
  with no reference to anything: do not ask about them again.
- One field in a store = one final text to paste. Never several versions to choose from.
- Check store limits and rules on Google's and Microsoft's own pages on the day.
- The owner merges, signs, and presses the final submit button. Never ask for the key or the passwords, never put them
  in the chat or on GitHub.

## Fixed facts

| What | Value |
|---|---|
| The project on the owner's PC | `C:\Users\grise\dgm-game` (the only one; never a new clone, a ZIP or copied folders) |
| Android Studio opens | `C:\Users\grise\dgm-game\android` |
| Signing key | the owner's existing key, probably `C:\Users\grise\Desktop\Work\DGM\DGM-Key`; never a new one |
| Signed Android file | `C:\Users\grise\dgm-game\android\app\release\app-release.aab` |
| Android version | `android/app/build.gradle.kts`: `versionCode` (always higher than any uploaded), `versionName` |
| Windows version | `windows/DGM/Package.appxmanifest`: `Version="x.y.z.0"` |
| Windows upload file | made by GitHub (`.github/workflows/windows.yml`), artifact `dgm-windows-store`, kept 14 days |
| Privacy policy | `https://dgm.kritere.com/privacy.html` |

Versions so far: Android 1 (1.0.0), 2 (1.0.1), 3 (1.1.0), 4 (2.0.0). Windows 1.0.0.0, 1.1.0.0, 2.0.0.0.

## A. Before both apps (Claude does this)

1. Propose the new version numbers; change them after the owner's OK, with the approved fixes. Commit and push.
2. GitHub must pass: the tests, the browser checks and the Windows build. Say so before the owner submits anything.

## B. Windows (Microsoft Store)

1. **Download.** Give the link to the GitHub Actions run of the Windows workflow. The owner downloads the artifact
   `dgm-windows-store` and extracts it. The file is in `windows\DGM\Packages`:
   `DGM_<version>_x86_x64_ARM64_bundle.msixupload`. It is not opened, only uploaded.
2. **Upload.** Partner Center > Apps and games > Don't Get Mad > Product release > **Start update** > **Packages**: drag
   the file in and wait for the check. The old package is removed by itself on Save: that is right. The yellow
   **runFullTrust** warning is normal. Save.
3. **Properties.** Genres: Card + board, Family + kids, Educational. The privacy address above. The broadcasting box stays
   ticked. Save.
4. **Age ratings.** If it says Complete, change nothing.
5. **Store listing** (texts, then pictures): only what the new version changes. Desktop pictures are 1920 x 1080 PNG.
   No old trailer or pictures of an old game. Save.
6. **Submission options.** There is **one** field, for runFullTrust. Paste only this:

   ```text
   Don't Get Mad is a packaged WinUI 3 desktop app (Windows App SDK, C#). runFullTrust is required for all packaged WinUI 3 / Win32 desktop apps; the app cannot run without it. It only opens one window that shows its own packaged HTML files in WebView2. It does not access files outside its package and app data folder, does not use the network, and collects no personal data. The game is also directed at children under 13.
   ```

7. Every section says Complete > the owner presses **Submit for certification**.

## C. Android (Google Play)

1. **Update the project.** The owner closes Android Studio, opens **Command Prompt** (not PowerShell, not the terminal in
   Android Studio) and pastes one line. When the new version is merged into `main`:

   ```bash
   cd /d C:\Users\grise\dgm-game && git checkout main && git pull && npm ci && npm run android:assets
   ```

   When it is not merged yet, only the pull changes: `git pull --ff-only origin <branch>`.
   It worked if the last line is `The game is copied into android\app\src\main\assets`. The owner pastes only the last
   lines, and only if there is an error. Sync alone is not enough: it does not bring the new game.
2. **Sync.** In Android Studio open `C:\Users\grise\dgm-game\android` > **File > Sync Project with Gradle Files**. Then
   `build.gradle.kts (Module :app)` must show the new `versionCode` and `versionName`.
3. **Signed bundle.** **Build > Generate Signed App Bundle or APK… > Android App Bundle > Next** > the existing key and the
   owner's passwords > **Next** > **release** > **Create**. Check that `app-release.aab` has today's date (the old file has
   the same name).
4. **Phone test.** The owner does this alone; no instructions needed.
5. **Play Console.** Upload the `.aab` to a test track first, then production. Texts and pictures last. The forms are
   described in `docs/prompts/StepF_google_play.md` (its description of the game is old).
   Not yet done for 2.0 when this was written: add the exact steps here once they are done.
