# Board drawing data

Used by the game screen (`src/ui`).

| File | What |
|---|---|
| `layout.ts` | Where every square sits on the whole board, in board units: a labyrinth spiral (square 1 top left, clockwise inwards to the festival in the middle), walls between the rings, the long Home square at the top left and the destination in the middle. Tested in `test/layout.test.ts`. |
| `art.ts`, `art-travel.ts`, `art-places.ts` | Animated storybook illustrations (filled SVG shapes + CSS motion, transform/opacity only), one per picture the game uses (the v2-only pictures were removed in the audit of 27 Nov 2026). Review them all at `/gallery.html` (`npm run dev`). |
| `art-kit.ts` | Shared palette, ink outlines, the reusable motions (bob, sway, spin, puff, ripple, …) and scenery helpers (water, clouds, sun, wheels, trees, people). |
| `art-modern.ts` | The grown-up redraw of the pictures (owner-approved, 15 Oct): same ink and colors, grown-up subjects; replaces the first drawings except cable-car and swap-arrows. Also the card faces of the held cards (`cardFace`). |
| `art-lantern.ts` | Step I: the Lantern Festival's new pictures (fallen tree, Village Bus, falling-rocks sign, Dragon Boat, Swap Market, forest) and `areaSign()`, the shared area sign frame (owner-approved 26 Nov 2026). |
| `icons.ts` | Small line icons (only a safety net for an unknown name). |
| `palette.ts` | Ink, paper, the color of each kind of square (green ▲, red ▼, blue ◆), the areas' washes. |
| `art-gifts.ts`, `gifts/` | Math mode: the gifts' pictures. |
| `art-count.ts` | Math mode: every picture of a quiz question (`countPic`), drawn from the numbers of the question. The kinds are in `art-solid`, `art-measure`, `art-lines`, `art-angle`, `art-geo`, `art-vol`, `art-data`, `art-stat`, `art-func` and the other `art-*.ts`. |
| `art-fit.ts`, `art-hues.ts` | Math mode: shared by the pictures: labels that keep clear of each other, and the colors by name. |
