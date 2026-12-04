# Supplied creature artwork

This folder contains the 14 original JPG creature images supplied with the
Element Fusion Lab build guide. Their filenames match the IDs in `src/data.js`.
The game uses only these supplied images and the 20 supplied cards in
`public/cards/`.

Six entries have no separate creature image: calcium, sulfur, ammonia, sand,
quicklime, and hydrogen-sulfide. They use a colored circle with their symbol or
formula, eyes, and a rarity-colored outline. Each still has a complete card JPG
for the Dex and discovery popup.

Missing, broken, or still-loading creature images always use that same canvas
fallback. A missing card image uses a card drawn from the unchanged game data.
Image loading never prevents the game from starting.
