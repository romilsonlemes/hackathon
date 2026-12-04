# Validation — animated 20-card edition

This file describes version 0.5.1: the animated 20-card game with a shared, fixed Score/Streak/Dex header on Lab, Fusion Cauldron, and Creature Dex. The game logic suite, lint, production build, changed-file HTTP checks, and direct HUD rendering checks were repeated for this revision. Earlier animation and presentation checks are identified below.

## Environment and source

- Official JavaScript starter: `@inglorious/create-game` 1.6.2.
- Node.js 26.14.0; pnpm 12.26.0.
- Inglorious Engine and renderer-2d; plain JavaScript.
- The chemistry data and quiz answers remain those of the supplied 20-card guide.

## Completed checks for this revision

- `pnpm test`: **53 tests passed across two files**.
- The fusion state machine progresses through merge, 1.2-second cook, flash, reveal, banner, and quiz. Ingredients remain in inventory while cooking; a successful reveal consumes the chosen pair and awards its first-discovery points exactly once.
- Cooking blocks navigation, catches, changes to selection, release, and new fusions. Read-only card inspection remains available.
- Reduced-motion mode completes the fusion and opens its unanswered quiz without stalling in the new cooking phase.
- Unsupported pairs preserve both inventory UIDs, score, streak, best streak, quiz counts, and the exact existing Dex. Their one-second feedback blocks duplicate Fuse, navigation, and release without restarting its timer, then restores controls. Reduced-motion failure returns both samples without opening a quiz or stalling.
- Card inspection accepts Lab tray cards, owned samples on Fuse, and visible fusion/quiz cards; rejects unknown IDs and unrelated undiscovered entries; and allows switching between owned close-ups.
- Inspecting a busy tray card freezes the cooking phase and Lab clocks for longer than the whole fusion duration, preserves inventory and score, and resumes on close. A visible reveal card can likewise be inspected before discovery without prematurely consuming ingredients or awarding points.
- Clicking the quiz card opens its close-up. Clicks and direct quiz/restart events cannot act on the quiz underneath; Close takes priority over the underlying quiz. The quiz can be answered and continued after closing the card.
- Locked Dex entries show a hint without revealing or unlocking a card.
- Clicking a third tray card while two ingredients are selected opens its close-up without changing the pair or inventory. A completion-screen card opens its close-up and returns to the completed collection without resetting progress.
- The enlarged eighth tray card can be selected at its outer corner and deselected by touch at its lifted corner without accidentally activating Release selected.
- All ten recipes work through the updated fusion button hit region. The Water flow exercises touch activation; the other recipe flows exercise mouse clicks.
- The top-right Dex counter in Fusion Cauldron opens the collection with either mouse or touch input.
- Clicking a filled cauldron slot deselects the correct sample; the remaining sample moves to the first slot. Clicking the now-empty second slot leaves the selection unchanged.
- Tests preserve coverage of fusion animation phases, quiz scoring and streaks, wrong-answer unlocks, unsupported pairs, duplicate discoveries, 20-entry completion, restart, inventory limits, release recovery, spawn timing/rarity, invalid events, modal guards, and the development helper.
- Card mapping tests confirm that Oxygen uses `/cards/oxygen.webp`; the other 19 active cards use their supplied JPG paths.
- `public/cards/oxygen.webp` is byte-identical to the latest uploaded Oxygen image: 81,534 bytes, SHA-256 `9403e3b48b63e8ad061bdbea490261b29a0d4d93b7467302711761ce1aa3325c`.
- `public/art/fusion-reference.webp` is byte-identical to the latest uploaded fusion-place image: 106,822 bytes, SHA-256 `273ca8f6fd59c74ce20d13730024ca402e705bb14a3a7b8518cf1d14255c4f0f`.

- ESLint passes for both test files.

## Integrated release checks

- Final `pnpm test`: **53 tests passed in two files** after all gameplay changes were integrated.
- Whole-project `pnpm lint`: passed without errors.
- `pnpm build`: passed with Vite 8.4.1, transforming 63 modules. The production JavaScript bundle is 93.27 kB (34.57 kB gzip).
- Started `pnpm dev` locally for 0.5.1: root HTML and six checked source/public asset URLs returned HTTP 200, including the updated screen and geometry modules.
- Started `pnpm preview` for the 0.5.1 production build: root HTML and four checked build/public asset URLs returned HTTP 200. Both servers were stopped after checking.
- The unchanged surrounding presentation was checked in 0.5.0: a focused jsdom integration check exercised 19 real preview-button clicks across selection, cooking, reveal, consumed inventory, quizzes, completion, and an existing close-up. Every populated preview dispatched the correct `inspectCard(id)` event, including the missing-art fallback. Empty previews remained disabled.
- Presentation sizing checks covered five frame shapes, resize and fullscreen events, and event cleanup. CSS dimensions remained within the available frame at 4:3, without modifying the canvas backing dimensions. These check the sizing calculation, not browser CSS layout.
- For the 0.5.0 animation release, rendered 134 frames using the actual Canvas2D game renderer and supplied artwork. The 8.93-second preview shows unsuccessful Sodium + Iron feedback, preserved ingredients, and successful Hydrogen + Oxygen cooking, sparkle reveal, and quiz. Inspected failure, cooking, reveal, result, and missing-background frames.
- A reduced-motion scene produced identical rendered images three seconds apart. Missing cauldron artwork still rendered with the fallback.
- Verified both encoded previews: MP4 at 800 × 600 / 15 fps and GIF at 640 × 480 / 10 fps. These use sampled game progress and are not browser footage.
- Rechecked that both supplied WebP images and the official starter's MIT LICENSE remain byte-identical to their original files.
- For 0.5.1, rendered Lab, Fusion Cauldron, and Dex with the same score, streak, and collection. Their Score `[405, 7, 117, 30]`, Streak `[529, 7, 112, 30]`, and Dex `[648, 7, 136, 30]` pixel regions are byte-identical across all three scenes.
- An extra failure-animation frame had a +2.663-pixel scene wobble while all three header regions stayed pixel-identical. Visually inspected the three-view comparison and failure scene. The shared header is drawn outside the scene transform, and the old lower fusion Score/Streak panels are removed.

## Local browser check

A live browser playthrough and responsive browser layout have not been verified in this authoring workspace. Its browser service could not connect to the localhost server. Automated engine tests do not render browser CSS or prove the absence of browser console errors. A separate direct Canvas2D artwork check verifies drawing, not a complete browser run.

On your PC, extract `Element-Fusion-Lab-Animated.zip`, open its `hackathon` folder, and run `START-GAME.cmd`, or run `pnpm.cmd install` followed by `pnpm.cmd dev`. Open the exact localhost URL printed in the terminal.

Verify a mouse catch and a touch tap if available, the cauldron's idle simmer, a successful Water/Salt cooking animation and sparkle reveal, an unsupported pair's amber puff and wobble, clicking and clearing the illustrated ingredient slots, the Fuse and top-right Dex buttons, a wrong quiz answer, releasing samples, card inspection during cooking and quizzes, the full Oxygen card in the Dex, all 20 discoveries, and restart. Resize the browser, check the narrow layout, and enter and exit Full screen. Check the browser console before pushing or submitting.

The Windows launcher has not been executed on a Windows PC in this environment. No backend, accounts, database, persistence, or PWA configuration are included. Refreshing starts a new session.
