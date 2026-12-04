// Element Fusion Lab - game data.
// Facts and quiz answers are real chemistry. Stability, special move and
// weakness are GAME FLAVOUR ONLY (copied from the card art), not science.

export const RARITY = {
  common: { stars: 1, color: "#66bb6a", weight: 60 },
  uncommon: { stars: 2, color: "#42a5f5", weight: 30 },
  rare: { stars: 3, color: "#ffca28", weight: 10 },
}

// prettier-ignore
export const ELEMENTS = [
  { id: "hydrogen", name: "Hydrogen", symbol: "H",  number: 1,  rarity: "common",   state: "Gas",   color: "#8ecae6", foundIn: "water, stars",                fact: "Hydrogen is the lightest element and the most common one in the universe.", move: "Float 10",      weakness: "Spark",        stability: 30 },
  { id: "oxygen",   name: "Oxygen",   symbol: "O",  number: 8,  rarity: "common",   state: "Gas",   color: "#e63946", foundIn: "air, water",                  fact: "About 21% of the air is oxygen.",                                         move: "Breathe 20",    weakness: "Rusting",      stability: 70 },
  { id: "carbon",   name: "Carbon",   symbol: "C",  number: 6,  rarity: "common",   state: "Solid", color: "#495057", foundIn: "living things, coal, diamonds, graphite", fact: "Diamond and graphite (the 'lead' in pencils) are both forms of carbon.", move: "Sparkle 30",    weakness: "Fire",         stability: 90 },
  { id: "nitrogen", name: "Nitrogen", symbol: "N",  number: 7,  rarity: "common",   state: "Gas",   color: "#9d8cd9", foundIn: "air",                         fact: "About 78% of the air is nitrogen.",                                       move: "Chill 20",      weakness: "None",         stability: 80 },
  { id: "silicon",  name: "Silicon",  symbol: "Si", number: 14, rarity: "common",   state: "Solid", color: "#d4b483", foundIn: "sand, quartz, computer chips", fact: "Computer chips are made from silicon.",                                  move: "Chip 30",       weakness: "Extreme heat", stability: 85 },
  { id: "iron",     name: "Iron",     symbol: "Fe", number: 26, rarity: "uncommon", state: "Solid", color: "#8d99ae", foundIn: "rocks, ore, Earth's core",    fact: "Earth's core is mostly iron.",                                            move: "Clang 30",      weakness: "Rust",         stability: 80 },
  { id: "sodium",   name: "Sodium",   symbol: "Na", number: 11, rarity: "uncommon", state: "Solid", color: "#7b2cbf", foundIn: "seawater, salt",              fact: "Sodium is a metal soft enough to cut with a knife.",                      move: "Fizz 40",       weakness: "Water",        stability: 30 },
  { id: "chlorine", name: "Chlorine", symbol: "Cl", number: 17, rarity: "uncommon", state: "Gas",   color: "#52b788", foundIn: "seawater, salt",              fact: "Chlorine helps keep pools and drinking water clean.",                     move: "Clean 30",      weakness: "Fresh air",    stability: 35 },
  { id: "calcium",  name: "Calcium",  symbol: "Ca", number: 20, rarity: "uncommon", state: "Solid", color: "#e9d8a6", foundIn: "limestone, shells, bones",    fact: "Calcium helps build strong bones and teeth.",                             move: "Strengthen 20", weakness: "Acid",         stability: 75 },
  { id: "sulfur",   name: "Sulfur",   symbol: "S",  number: 16, rarity: "rare",     state: "Solid", color: "#ffd60a", foundIn: "volcanoes, hot springs",      fact: "Sulfur forms bright yellow crystals near volcanoes.",                     move: "Steam 30",      weakness: "Heat",         stability: 45 },
]

// prettier-ignore
export const COMPOUNDS = [
  { id: "water",             name: "Water",             formula: "H2O",   madeFrom: ["hydrogen", "oxygen"],  rarity: "common",   state: "Liquid", color: "#4cc9f0", foundIn: "oceans, rain, rivers",       fact: "Two hydrogen atoms and one oxygen atom make one water molecule.",                 move: "Splash 20",    weakness: "Heat",        stability: 100 },
  { id: "salt",              name: "Salt",              formula: "NaCl",  madeFrom: ["sodium", "chlorine"],  rarity: "common",   state: "Solid",  color: "#dee2e6", foundIn: "oceans, kitchens",           fact: "Sodium is a reactive metal and chlorine is a toxic gas, yet together they make table salt.", move: "Season 20", weakness: "Water", stability: 85 },
  { id: "carbon-dioxide",    name: "Carbon dioxide",    formula: "CO2",   madeFrom: ["carbon", "oxygen"],    rarity: "common",   state: "Gas",    color: "#adb5bd", foundIn: "air, fizzy drinks",          fact: "Plants take in carbon dioxide to make food, and we breathe it out.",              move: "Bubble 20",    weakness: "Plants",      stability: 70 },
  { id: "rust",              name: "Rust",              formula: "Fe2O3", madeFrom: ["iron", "oxygen"],      rarity: "common",   state: "Solid",  color: "#b5651d", foundIn: "old bikes, bridges, nails",  fact: "Iron rusts when it meets oxygen and water. Rust is hydrated iron oxide.",         move: "Crumble 20",   weakness: "Dry air",     stability: 40 },
  { id: "sand",              name: "Sand (silica)",     formula: "SiO2",  madeFrom: ["silicon", "oxygen"],   rarity: "common",   state: "Solid",  color: "#e9c46a", foundIn: "beaches, deserts",           fact: "Quartz is pure silica (SiO2), and most sand is mostly quartz.",                   move: "Sandstorm 30", weakness: "Water",       stability: 70 },
  { id: "methane",           name: "Methane",           formula: "CH4",   madeFrom: ["carbon", "hydrogen"],  rarity: "uncommon", state: "Gas",    color: "#99d98c", foundIn: "natural gas, swamps",        fact: "Methane is the main gas in natural gas.",                                         move: "Flare 30",     weakness: "Air",         stability: 60 },
  { id: "hydrochloric-acid", name: "Hydrochloric acid", formula: "HCl",   madeFrom: ["hydrogen", "chlorine"],rarity: "uncommon", state: "Liquid", color: "#a7c957", foundIn: "your stomach, labs",         fact: "Your stomach makes dilute hydrochloric acid to digest food and kill germs.",      move: "Digest 40",    weakness: "Baking soda", stability: 45 },
  { id: "ammonia",           name: "Ammonia",           formula: "NH3",   madeFrom: ["nitrogen", "hydrogen"],rarity: "uncommon", state: "Gas",    color: "#b8b8ff", foundIn: "fertilizer, cleaners",       fact: "Most ammonia made in factories is used to make fertilizer for crops.",            move: "Feed 30",      weakness: "Acid",        stability: 55 },
  { id: "quicklime",         name: "Quicklime",         formula: "CaO",   madeFrom: ["calcium", "oxygen"],   rarity: "rare",     state: "Solid",  color: "#f4a261", foundIn: "cement, lime kilns",         fact: "Quicklime is made by heating limestone, and it is used to make cement.",         move: "Heat Up 40",   weakness: "Water",       stability: 50 },
  { id: "hydrogen-sulfide",  name: "Hydrogen sulfide",  formula: "H2S",   madeFrom: ["hydrogen", "sulfur"],  rarity: "rare",     state: "Gas",    color: "#c9e265", foundIn: "volcanoes, swamps",          fact: "Hydrogen sulfide smells like rotten eggs.",                                       move: "Stink 40",     weakness: "Fresh air",   stability: 50 },
]

export const ALL = [...ELEMENTS, ...COMPOUNDS] // 20 Dex entries
export const BY_ID = Object.fromEntries(ALL.map((item) => [item.id, item]))
const BY_SYMBOL = Object.fromEntries(
  ELEMENTS.map((e) => [e.symbol.toLowerCase(), e.id]),
)

// Accepts an id, a name or a symbol, any case: "Oxygen", "oxygen", "O".
export function toId(x) {
  const s = String(x).trim().toLowerCase()
  return BY_ID[s] ? s : (BY_SYMBOL[s] ?? s)
}

// RECIPES key = two element ids, lowercase, sorted, joined by "+".
export const recipeKey = (a, b) => [toId(a), toId(b)].sort().join("+")
export const RECIPES = Object.fromEntries(
  COMPOUNDS.map((c) => [recipeKey(...c.madeFrom), c.id]),
)

// fuse("O", "hydrogen") -> the Water compound object, or null = "No reaction".
export function fuse(a, b) {
  const id = RECIPES[recipeKey(a, b)]
  return id ? BY_ID[id] : null
}

// Pick a rarity by weight (60/30/10), then a random element of that rarity.
export function rollSpawn(rng = Math.random) {
  const total = Object.values(RARITY).reduce((sum, r) => sum + r.weight, 0)
  let roll = rng() * total
  let rarity = "common"
  for (const [name, r] of Object.entries(RARITY)) {
    if (roll < r.weight) {
      rarity = name
      break
    }
    roll -= r.weight
  }
  const pool = ELEMENTS.filter((e) => e.rarity === rarity)
  return pool[Math.floor(rng() * pool.length)]
}

// One 3-choice question per fusion. `answer` = index of the correct choice.
// prettier-ignore
export const QUIZ = {
  "water":             { q: "How many hydrogen atoms are in one water molecule (H2O)?", choices: ["One", "Two", "Three"], answer: 1 },
  "salt":              { q: "Table salt is sodium plus which element?",               choices: ["Chlorine", "Oxygen", "Carbon"], answer: 0 },
  "carbon-dioxide":    { q: "Which gas do plants take in to make their food?",        choices: ["Oxygen", "Nitrogen", "Carbon dioxide"], answer: 2 },
  "rust":              { q: "Iron rusts when it meets oxygen and...?",                choices: ["Sunlight", "Water", "Sand"], answer: 1 },
  "sand":              { q: "Quartz, the main mineral in most sand, is made of...?",  choices: ["Silicon and oxygen", "Sodium and chlorine", "Carbon and hydrogen"], answer: 0 },
  "methane":           { q: "Methane (CH4) is the main gas in...?",                   choices: ["The air we breathe", "Fizzy drinks", "Natural gas"], answer: 2 },
  "hydrochloric-acid": { q: "Which body part makes dilute hydrochloric acid?",        choices: ["Lungs", "Stomach", "Heart"], answer: 1 },
  "ammonia":           { q: "Most factory-made ammonia (NH3) is used to make...?",    choices: ["Glass", "Plastic bottles", "Fertilizer for crops"], answer: 2 },
  "quicklime":         { q: "Quicklime (CaO) is made by heating which rock?",          choices: ["Limestone", "Granite", "Basalt"], answer: 0 },
  "hydrogen-sulfide":  { q: "What does hydrogen sulfide (H2S) smell like?",           choices: ["Fresh flowers", "Rotten eggs", "Lemons"], answer: 1 },
}

// Art files in public/. Six creatures have no art yet -> use card or circle.
export const HAS_CREATURE_ART = new Set([
  "carbon-dioxide",
  "carbon",
  "chlorine",
  "hydrochloric-acid",
  "hydrogen",
  "iron",
  "methane",
  "nitrogen",
  "oxygen",
  "rust",
  "salt",
  "silicon",
  "sodium",
  "water",
])
const BASE = import.meta.env?.BASE_URL || "/"
export const cardSrc = (id) =>
  `${BASE}cards/${id}.${id === "oxygen" ? "webp" : "jpg"}`
export const creatureSrc = (id) =>
  HAS_CREATURE_ART.has(id) ? `${BASE}creatures/${id}.jpg` : null

// Formula with real subscripts for display: "H2O" -> "H₂O".
export const pretty = (f) => f.replace(/\d/g, (d) => "₀₁₂₃₄₅₆₇₈₉"[d])
