import { describe, expect, test } from "vitest"

import {
  ALL,
  BY_ID,
  cardSrc,
  COMPOUNDS,
  creatureSrc,
  ELEMENTS,
  fuse,
  HAS_CREATURE_ART,
  pretty,
  QUIZ,
  recipeKey,
  rollSpawn,
} from "@/data.js"

describe("supplied 20-card chemistry data", () => {
  test("contains ten unique elements, ten compounds, and one three-choice quiz per compound", () => {
    expect(ELEMENTS).toHaveLength(10)
    expect(COMPOUNDS).toHaveLength(10)
    expect(ALL).toHaveLength(20)
    expect(new Set(ALL.map((item) => item.id)).size).toBe(20)
    expect(Object.keys(QUIZ).sort()).toEqual(
      COMPOUNDS.map((item) => item.id).sort(),
    )
    for (const compound of COMPOUNDS) {
      const quiz = QUIZ[compound.id]
      expect(quiz.choices).toHaveLength(3)
      expect(Number.isInteger(quiz.answer)).toBe(true)
      expect(quiz.choices[quiz.answer]).toBeTypeOf("string")
      expect(
        compound.madeFrom.every((id) =>
          ELEMENTS.some((item) => item.id === id),
        ),
      ).toBe(true)
    }
  })

  test.each(COMPOUNDS)(
    "$id uses the same unordered element pair in both directions",
    (compound) => {
      const [a, b] = compound.madeFrom
      expect(fuse(a, b)).toEqual(compound)
      expect(fuse(b, a)).toEqual(compound)
      expect(recipeKey(a, b)).toBe([a, b].sort().join("+"))
    },
  )

  test("accepts symbols and names in any case, while unsupported pairs stay non-reactive", () => {
    expect(fuse(" O ", "Hydrogen").id).toBe("water")
    expect(fuse("CL", "na").id).toBe("salt")
    expect(fuse("iron", "sodium")).toBeNull()
    expect(fuse("hydrogen", "hydrogen")).toBeNull()
    expect(fuse("unknown", "oxygen")).toBeNull()
    expect(fuse(null, undefined)).toBeNull()
  })

  test("spawn weights have 60 percent common, 30 percent uncommon, and 10 percent rare ranges", () => {
    const counts = { common: 0, uncommon: 0, rare: 0 }
    for (let index = 0; index < 1000; index++) {
      const spawned = rollSpawn(() => (index + 0.5) / 1000)
      expect(ELEMENTS).toContain(spawned)
      counts[spawned.rarity]++
    }
    expect(counts).toEqual({ common: 600, uncommon: 300, rare: 100 })
  })

  test("uses all supplied card names and the fourteen available creature files", () => {
    expect(HAS_CREATURE_ART.size).toBe(14)
    for (const item of ALL) {
      expect(cardSrc(item.id)).toBe(
        `/cards/${item.id}.${item.id === "oxygen" ? "webp" : "jpg"}`,
      )
      expect(creatureSrc(item.id)).toBe(
        HAS_CREATURE_ART.has(item.id) ? `/creatures/${item.id}.jpg` : null,
      )
    }
    expect(
      ALL.filter((item) => !creatureSrc(item.id))
        .map((item) => item.id)
        .sort(),
    ).toEqual([
      "ammonia",
      "calcium",
      "hydrogen-sulfide",
      "quicklime",
      "sand",
      "sulfur",
    ])
    expect(pretty(BY_ID.water.formula)).toBe("H₂O")
    expect(pretty(BY_ID.rust.formula)).toBe("Fe₂O₃")
  })
})
