# Cross-stitch Christmas Card Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A static page that plays bloom, greeting, card, opening and letter in cross-stitch style.

**Architecture:** Flower shapes are pure functions of an `open` value (0 to 1). They are drawn to a hidden canvas, sampled into a grid of thread numbers, and only changed cells are repainted. The card and letter are HTML with a CSS 3D cover. One controller owns the current scene.

**Tech Stack:** HTML, CSS, classic browser scripts, Canvas 2D. Tests: `node --test` and the preinstalled Playwright.

**Spec:** `docs/superpowers/specs/2026-12-24-cross-stitch-card-design.md`

## Global Constraints

- No build step, no runtime dependencies, no requests to other sites.
- Classic scripts, not ES modules, so opening `index.html` from disk works. Each file adds to `globalThis.Card`.
- Relative paths only: Pages serves from `/Christmas_Card/`.
- Letter text is inserted with `textContent`, never as HTML.
- Exact copy: "Merry Christmas", "Tap the card to open it", "Watch again".
- `cross-stitch-prototype.js` is reference for shapes and colours; do not load it in the page.

## Review Focus

1. Very long letter: the letter scrolls, and the last line and "Watch again" are reachable (Task 4).
2. Blank name or missing field in `letter.js`: shows "Dear you," and skips the blank part (Task 4).
3. Rotating the phone or resizing mid-scene: scene repaints to fill the screen (Task 3).
4. Double-tapping the cover: it opens once and stays open (Task 4).
5. Quotes, accents, emoji or `<` in the letter: shown exactly as typed (Task 4).

## Files

| File | Responsibility |
|---|---|
| `index.html` | Page structure, script order, `noindex` |
| `letter.js` | The name and letter, with instructions in comments |
| `css/card.css` | Layout, card, 3D opening, letter |
| `js/flowers.js` | Flower geometry |
| `js/stitch.js` | Grid sampling and painting |
| `js/scenes.js` | Plant layouts and per-scene timing |
| `js/main.js` | Scene order, taps, letter, replay |
| `fonts/` | Jersey 10 and Bitter as woff2, with licences |
| `tests/` | `flowers.test.js`, `stitch.test.js`, `page.test.js` |

---

### Task 1: Flowers that open

**Files:** Create `js/flowers.js`, `tests/flowers.test.js`

**Interfaces:**
- Produces: `Card.plant({type, x, y, scale, rot, rootX, rootY, curve}, grow, open) -> Shape[]`; `type` is `'tulip' | 'lily' | 'bud'`.
- `Shape = {role, side, spine, left, right}`, with arrays of `[x, y]`; roles are `stem leaf tb ts tf lb lf st an`, as in the prototype.

- [ ] **Step 1: Write failing tests**
  - `grow = 0` returns `[]`.
  - `grow = 1, open = 1`: a tulip has 5 petal shapes (`tb ts tf`); a lily has 6 (`lb lf`).
  - Width of all lily petal points at `open = 0` is less than 40% of the width at `open = 1`.
  - At `grow = 0.5` the highest stem point is lower on screen than at `grow = 1`.
  - No coordinate is `NaN` for `grow` and `open` in 0, 0.25, 0.5, 0.75, 1.
- [ ] **Step 2:** Run `node --test tests/flowers.test.js`. Expected: FAIL.
- [ ] **Step 3: Implement** by porting `petal`, `stem`, `tulip`, `lily`, `bud` and `plant`. `grow` shortens the stem and scales leaves. `open` moves petal angles from pointing along the stem to their final angle, and scales petal width from 35% to 100%. Stamens appear after `open > 0.6`.
- [ ] **Step 4:** Run the same command. Expected: PASS.
- [ ] **Step 5:** Commit: `Add tulip and lily shapes that open`.

### Task 2: Stitching

**Files:** Create `js/stitch.js`, `tests/stitch.test.js`, `fonts/*`

**Interfaces:**
- Consumes: `Shape[]` from Task 1.
- Produces: `Card.THREADS: string[14]`; `Card.nearestThread(r, g, b) -> 0..13`;
  `Card.sample(drawFn, cols, rows) -> Int8Array` (-1 is bare cloth; `drawFn(ctx)` uses logical units, one cell is 4.7);
  `Card.drawShapes(ctx, shapes)`; `new Card.Cloth(canvas, {cloth: boolean})` with `resize(cols, rows, cellPx)`, `show(grid, now)`, `finish(grid)`.

- [ ] **Step 1: Write failing tests:** every thread colour maps to its own index; `Card.cellState(age)` returns `'symbol'` below 260 ms and `'thread'` from 260 ms.
- [ ] **Step 2:** Run `node --test tests/stitch.test.js`. Expected: FAIL.
- [ ] **Step 3: Implement.** Pre-draw one small image per thread and one per symbol, then repaint only cells whose thread or state changed. `finish` skips the symbol state. Port `D1`, `TH` and `SY` from the prototype.
- [ ] **Step 4:** Run the same command. Expected: PASS.
- [ ] **Step 5:** Add the woff2 fonts and their OFL licences. Commit: `Add stitch renderer and fonts`.

### Task 3: Bloom and greeting

**Files:** Create `index.html`, `css/card.css`, `js/scenes.js`, `js/main.js`, `tests/page.test.js`

**Interfaces:**
- Consumes: `Card.plant`, `Card.sample`, `Card.drawShapes`, `Card.Cloth`.
- Produces: `Card.layout(aspect) -> {cols, rows: 170, bloom: Plant[], greeting: Plant[], cover: Plant[]}`;
  `Card.go(scene)`, where scene is `'bloom' | 'greeting' | 'card' | 'letter'`; the current scene is in `document.body.dataset.scene`.

- [ ] **Step 1: Write failing page tests** at 390x844 and 1440x900:
  - starts at `bloom`, reaches `greeting` within 8 s and `card` within 13 s;
  - a tap during `bloom` goes to `card`;
  - after a resize the canvas covers the window;
  - no console errors and no requests to other hosts;
  - with reduced motion, `card` is reached within 5 s.
- [ ] **Step 2:** Run `node --test tests/page.test.js`. Expected: FAIL.
- [ ] **Step 3: Implement.** Logical height is 800 and width follows the screen. Wide screens repeat the phone layout every 394 units, mirrored. Plants start 0 to 1.8 s apart, grow for 2 s, then open for 2.2 s. Sample at 12 frames per second. Greeting letters are Jersey 10 sampled into the grid; snow stays off the letters.
- [ ] **Step 4:** Run the same command. Expected: PASS. Take screenshots at 1, 3, 6 and 9 s in both sizes and compare them with the mockup.
- [ ] **Step 5:** Commit: `Add bloom intro and greeting`.

### Task 4: Card, opening and letter

**Files:** Create `letter.js`; modify `index.html`, `css/card.css`, `js/main.js`, `tests/page.test.js`

**Interfaces:**
- Consumes: `Card.go`, `Card.layout().cover`, `Card.Cloth`.
- Produces: `Card.letter = {to: string, message: string, closing: string, from: string}`. `message` is a backtick string; blank lines separate paragraphs.

- [ ] **Step 1: Write failing page tests:**
  - clicking the cover, or pressing Enter on it, reaches `letter`; a double click also ends on `letter`;
  - `to: ''` shows "Dear you,"; a blank `from` leaves no empty line;
  - the message `<b>Ñ "hi"</b> 🎄` appears exactly as typed;
  - with 40 paragraphs, "Watch again" can be scrolled into view at 390x844;
  - "Watch again" returns to `bloom`.
- [ ] **Step 2:** Run `node --test tests/page.test.js`. Expected: the new tests FAIL.
- [ ] **Step 3: Implement.** The cover is a `<button>` that rotates to -160 degrees around its left edge over 1.4 s. On phones the open card moves so the letter fills about 88% of the width. After opening, focus moves to the letter heading. `letter.js` contains sample text and comments that explain each field.
- [ ] **Step 4:** Run `node --test tests/`. Expected: all PASS. Check screenshots before, during and after opening.
- [ ] **Step 5:** Commit: `Add card opening and letter`.

### Task 5: Ready for GitHub Pages

**Files:** Create `.nojekyll`; modify `README.md`, `tests/page.test.js`

- [ ] **Step 1:** Add a test that serves the repo under `/Christmas_Card/` and one that opens it by `file://`; both must reach `card` with no failed requests. Run `node --test tests/page.test.js`; fix any path it exposes.
- [ ] **Step 2:** In the README, explain how to edit `letter.js`, preview the card, and turn on Pages (Settings, Pages, Deploy from a branch, `main`, `/ (root)`). State that the repo and letter are public.
- [ ] **Step 3:** Run `node --test tests/`. Expected: all PASS. Commit: `Prepare card for GitHub Pages`, then push.
