// Canvas geometry. Fusion controls align with the supplied 1152 x 864 artwork.
export const W = 800
export const H = 600
export const MAX_SPAWNS = 5
export const SPAWN_EVERY = 1.2
export const SPAWN_LIFE = 7
export const MAX_INVENTORY = 8
export const SLOT_A = [326, 259]
export const SLOT_B = [473, 259]
export const CENTRE = [400, 215]
export const CAULDRON_LIQUID = [400, 136]
export const FUSE_RECT = [318, 311, 164, 47]
export const RELEASE_RECT = [590, 388, 180, 30]
export const FUSION_DEX_RECT = [648, 7, 136, 30]
export const TRAY_Y = 478
export const TRAY_CARD_WIDTH = 80
export const TRAY_CARD_HEIGHT = 106
export const TRAY_SELECTED_LIFT = 6
export const DEMO_START = ["hydrogen", "oxygen", "sodium", "chlorine"]
export const COMPLETION_CARDS = [
  "water",
  "salt",
  "carbon-dioxide",
  "methane",
  "ammonia",
  "hydrogen-sulfide",
]
export const NAV = [
  { event: "openLab", label: "Lab", x: 40 },
  { event: "openFuse", label: "Fuse", x: 300 },
  { event: "openDex", label: "Dex", x: 560 },
]
export const trayX = (i) => 70 + i * 94
