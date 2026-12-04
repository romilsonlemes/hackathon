# Element Fusion Lab — animated 20-card edition

An educational browser game for the **Byte-Sized Hackathon: Inglorious Coderz**. Click floating element creatures, fuse two inventory cards, watch the cauldron cook a new compound, and answer a chemistry quiz. Collect **10 elements and 10 compounds** in the Creature Dex.

This version follows the supplied **Element Fusion Lab Build Spec and Game Guide** and `game-assets.zip`, with the latest supplied Oxygen card and fusion-place image used directly in the game. The Oxygen card keeps the uploaded full-resolution artwork. The fusion screen uses the uploaded illustrated lab with live ingredient slots, a working Fuse button, and a discovery panel. Animated bubbles, steam, and a glowing surface bring the cauldron to life. The ten recipes, facts, and quiz answers are preserved.

The responsive game workspace uses the available browser area, with larger tray cards and readable card previews. Use **Full screen** to expand the entire workspace; press **Esc** to leave fullscreen. The game canvas keeps its 800 × 600 coordinate system, so its artwork and click targets scale together.

Version **0.5.1** gives Lab, Fusion Cauldron, and Creature Dex the same fixed top header. Score and Streak keep the same positions, sizes, and colors when switching views, and stay still during the cauldron's wobble. The Dex counter at the top right opens the collection from Fusion Cauldron.

## Run on your computer

Use **Node.js 26 or newer** and **pnpm**. Development checks use Node.js **26.14.0** and pnpm **12.26.0**. Download and extract **`Element-Fusion-Lab-Animated.zip`**. On Windows, open its `hackathon` folder and double-click **`START-GAME.cmd`**. The launcher installs dependencies when needed and starts the game with your browser.

To start manually, open a terminal in that same `hackathon` folder—the folder containing `package.json`:

```sh
pnpm install
pnpm dev
```

For Windows PowerShell:

```powershell
pnpm.cmd install
pnpm.cmd dev
```

Open the **localhost URL printed by that terminal**. Keep the terminal open while playing. Press **Ctrl+C** to stop the server. Opening `index.html` directly does not run this Vite project.

The source archive must be downloaded onto your computer before `Expand-Archive` can extract it. If your download has a different name or location, use its actual path.

## Play

1. **Lab:** click or tap a floating creature to catch it. The first four spawns are Hydrogen, Oxygen, Sodium, and Chlorine so the first two experiments are easy to demonstrate.
2. **Fuse:** select two inventory cards and press **FUSE!**. Cards slide into their slots and merge. A successful pair cooks for 1.2 seconds with stronger bubbling, steam, and glow, then flashes and reveals the compound card with a sparkle burst.
3. **Learn:** read the fact and choose A, B, or C. **A wrong answer still unlocks the creature.** The correct choice turns green; a wrong choice turns red. Continue returns to the game.
4. **Dex:** inspect the 20-card collection. Click a discovered card to read it at a larger size. Unknown cards show a card back. You can also click **View card** in a sample preview on the Lab or Fuse workspace for a close-up.
5. Collect all 10 elements and all 10 compounds to complete the Dex. After acknowledging the final quiz, view the completed collection or start again.

The game needs only a mouse or touch input. There is no overall time limit. Up to five creatures drift around the lab, appearing about every 1.2 seconds. A creature leaves after seven seconds of Lab time; its lifetime pauses while another screen or dialog is open. Spawn rarity is 60% common, 30% uncommon, and 10% rare after the fixed opening sequence.

The inventory holds **eight samples**. A successful fusion uses its two ingredients; their Dex entries remain collected. An unsupported pair makes the cauldron wobble with an amber puff and **No reaction** feedback, then returns both cards and clears the selection. It does not change your score, streak, collection, or quiz progress. If your tray is full, select unwanted cards on the Fuse screen and use **Release selected** to make room. This also prevents a full inventory of incompatible elements from blocking the game.

On the Lab screen, the preview panels show your latest and previous catch. On the Fuse screen, they show your selected ingredients, including while the cauldron is cooking. During a quiz, the first preview shows the new compound. Wide windows show larger illustrated previews beside the game; compact windows put **View card** controls below it. Populated previews stay clickable so you can read the complete card during a fusion or quiz. An open card view pauses the fusion until you close it and prevents actions on the screen underneath.

You can also click a Lab tray card, a card visible during a fusion, the large quiz card, or a card on the completion screen to inspect it. On the idle Fuse screen, tray cards select or deselect ingredients; if two are already selected, clicking a third card opens its close-up without changing the pair. Close the close-up with its **Close** button or by clicking the enlarged card; the paused fusion resumes where you left it. Locked Dex entries give a hint without revealing or unlocking the card.

Click a selected inventory card or its filled cauldron slot to deselect it. The remaining ingredient moves into the first slot. Click the Dex counter at the top right of the fusion screen to open the collection. The Sound button mutes optional synthesized sounds. Reduced-motion preferences skip moving effects: successful pairs still open the quiz, while failed pairs return both samples. Restart begins a new session; finish the current fusion/quiz before restarting.

## Recipes

| Ingredients         | Discovery         | Display formula |
| ------------------- | ----------------- | --------------- |
| Hydrogen + oxygen   | Water             | H₂O             |
| Sodium + chlorine   | Salt              | NaCl            |
| Carbon + oxygen     | Carbon dioxide    | CO₂             |
| Iron + oxygen       | Rust              | Fe₂O₃           |
| Silicon + oxygen    | Sand (silica)     | SiO₂            |
| Carbon + hydrogen   | Methane           | CH₄             |
| Hydrogen + chlorine | Hydrochloric acid | HCl             |
| Nitrogen + hydrogen | Ammonia           | NH₃             |
| Calcium + oxygen    | Quicklime         | CaO             |
| Hydrogen + sulfur   | Hydrogen sulfide  | H₂S             |

Recipes select element types; they are not balanced reaction equations. Facts and quiz answers come from the supplied data. In particular, the rust fact includes water, and hydrochloric acid is described as dilute in the stomach, not as a weak acid. **Stability, special moves, weaknesses, and rarity are game flavour.**

## Scoring

- Catch a sample: **+10 points**.
- Discover a compound for the first time: **+50 points**, once per compound.
- Correct quiz answer: **+100**, plus **20** for each preceding correct answer in the current streak. Consecutive bonuses are 100, 120, 140, and so on.
- Wrong answer: no quiz points; streak resets. The compound stays unlocked.
- Repeat fusions offer another quiz, without another discovery award.

Progress is kept for the current session. **Refreshing the page resets the game.** There are no accounts, backend, database, or offline/PWA configuration.

## Supplied artwork and fallbacks

This edition uses only the supplied image assets:

- **20 active collectible card images**: the latest Oxygen card at `public/cards/oxygen.webp`, plus the other 19 supplied JPG cards.
- `public/creatures/`: **14 supplied JPG creature portraits**.
- `public/art/fusion-reference.webp`: the latest supplied fusion-place illustration.

Both newly supplied WebP files are copied unchanged. Card filenames match the data IDs, such as `carbon-dioxide.jpg`, `hydrochloric-acid.jpg`, and `oxygen.webp`. The six creatures without separate portraits—calcium, sulfur, ammonia, sand, quicklime, and hydrogen sulfide—use colored circles with their symbols or formulas. Every entry still has a supplied card image.

If any image is missing, broken, or loading, the game draws its fallback immediately. A missing card is drawn from the same game data. Image loading does not block play.

## Checks and production build

```sh
pnpm test
pnpm lint
pnpm build
pnpm preview --host 127.0.0.1
```

`pnpm build` writes production files to `dist/`; the preview command prints a separate local URL for that build. Use `.cmd` for these commands in PowerShell if necessary.

Tests exercise the real Inglorious game state and the canvas click/touch coordinates, including all recipes, successful and failed fusion transitions, reduced motion, scoring, inventory limits, recovery from a full tray, inspection that pauses/resumes cooking, quiz modal guards, invalid events, all 20 discoveries, and reset. See `VALIDATION.md` for the checks actually completed. Automated tests and direct canvas rendering are not a live browser playthrough: play the game in your localhost browser before pushing or submitting.

## Changes from the supplied starter

The gameplay, data, and animation pattern follow the supplied guide. Fusion slots and button hit areas line up with the latest supplied fusion-place image. Changes include:

- Use the exact uploaded Oxygen card and fusion-place image, with interactive controls aligned to the illustrated cauldron.
- Animate a gentle idle simmer and a stronger cooking stage before revealing a successful fusion.
- Distinguish a successful discovery's sparkle burst from an unsuccessful pair's amber puff and cauldron wobble.
- Fill the available viewport with a responsive workspace, enlarge tray cards, and offer readable sample-card previews.
- Allow clearing a filled cauldron slot and opening the Dex through the illustrated discovery panel.
- Release selected samples so a full incompatible inventory cannot trap the player.
- Validate inventory IDs, quiz answers, and development helper inputs.
- Block navigation and state changes during fusions and quizzes.
- Keep the unique-ID counter inside the Lab state, and bound frame movement.
- Pause creature lifetimes away from the Lab.
- Add larger card views for caught samples and the Dex, a complete-collection result, and restart.
- Limit `devGive` and the browser console engine handle to development builds.
- Keep drawing in `src/screens.js` and shared canvas dimensions in `src/layout.js` to make the event logic easier to maintain.

For a development demo only, `pnpm dev` exposes the engine in the browser console:

```js
engine.notify("devGive", ["hydrogen", "oxygen"])
```

The helper accepts valid element IDs and respects the eight-sample inventory limit. Normal gameplay does not depend on it.

## Structure and license

`src/main.js` starts **Inglorious Engine + renderer-2d**. One **Lab** entity in `src/game.js` holds gameplay state; a small Game entity provides renderer dimensions. `src/data.js` owns the supplied chemistry data, `src/anim.js` owns animation helpers, `src/cards.js` handles images and card fallbacks, and `src/screens.js` draws the screens. `src/presentation.js` keeps the surrounding preview panels in sync with the Lab state. No additional game framework is used.

The project started from the official **`@inglorious/create-game` 1.6.2 JavaScript template**. Its original **MIT LICENSE** remains intact, including **Copyright © 2025 Inglorious Coderz Srl.** See [LICENSE](LICENSE). Framework documentation: [inglorious.dev](https://inglorious.dev/).
