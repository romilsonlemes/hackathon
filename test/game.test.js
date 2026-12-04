import { createGame } from "@inglorious/engine/test.js"
import { v } from "@inglorious/utils/v.js"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"

import { MOTION } from "@/anim.js"
import { ALL, COMPOUNDS, QUIZ } from "@/data.js"
import gameConfig from "@/game.js"
import {
  COMPLETION_CARDS,
  FUSE_RECT,
  FUSION_DEX_RECT,
  RELEASE_RECT,
  SLOT_A,
  SLOT_B,
  TRAY_CARD_HEIGHT,
  TRAY_CARD_WIDTH,
  TRAY_SELECTED_LIFT,
  TRAY_Y,
  trayX,
} from "@/layout.js"

const at = (x, y) => v(x, 0, 600 - y)
const rectCenter = ([x, y, width, height]) => [x + width / 2, y + height / 2]

describe("20-card lab with the real Inglorious Engine", () => {
  let game
  let fixtureUid
  const lab = () => game.entity("lab")

  beforeEach(() => {
    game = createGame(gameConfig)
    game.step(5)
    fixtureUid = 10000
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  function send(event, payload) {
    return game.notify(event, payload).step(2)
  }

  function click(x, y) {
    send("mouseClick", at(x, y))
  }

  function arrangeInventory(ids) {
    lab().inventory = ids.map((id) => ({ uid: fixtureUid++, id }))
    lab().selected = []
    lab().slideStart = {}
    return [...lab().inventory]
  }

  function addCatchable(id, x = 200, y = 180) {
    const uid = fixtureUid++
    lab().spawns.push({ uid, id, x, y, vx: 0, vy: 0, born: lab().clock })
    return uid
  }

  function startFusion(ids) {
    send("openFuse")
    const items = arrangeInventory(ids)
    for (const item of items.slice(0, 2)) send("selectForFusion", item.uid)
    send("fuse")
    return items
  }

  function finishFusion() {
    const duration =
      MOTION.merge + MOTION.cook + MOTION.flash + MOTION.reveal + MOTION.banner
    game.advance(duration / 1000 + 0.3)
    expect(lab().fusion).toBeNull()
    expect(lab().popup).not.toBeNull()
  }

  test("opens directly on an untimed Lab with state kept on the Lab entity", () => {
    expect(lab().screen).toBe("lab")
    expect(lab().inventory).toEqual([])
    expect(lab().dex).toEqual({})
    expect(lab().score).toBe(0)
    expect(lab().streak).toBe(0)
    expect(lab().position).toEqual([0, 0, 600])
    expect(game.entity("game").size).toEqual([800, 600])
  })

  test("the first four timed spawns are Hydrogen, Oxygen, Sodium, and Chlorine", () => {
    game.advance(4)
    expect(
      lab()
        .spawns.slice(0, 4)
        .map((item) => item.id),
    ).toEqual(["hydrogen", "oxygen", "sodium", "chlorine"])
  })

  test("spawns expire, stay inside the play area, and never exceed five at once", () => {
    game.advance(0.5)
    const firstUid = lab().spawns[0].uid
    for (let index = 0; index < 12; index++) {
      game.advance(1)
      expect(lab().spawns.length).toBeLessThanOrEqual(5)
      for (const creature of lab().spawns) {
        expect(creature.x).toBeGreaterThanOrEqual(50)
        expect(creature.x).toBeLessThanOrEqual(750)
        expect(creature.y).toBeGreaterThanOrEqual(90)
        expect(creature.y).toBeLessThanOrEqual(400)
      }
    }
    expect(lab().spawns.some((creature) => creature.uid === firstUid)).toBe(
      false,
    )
  })

  test("mouse clicks and touch taps catch creatures using the canvas world coordinates", () => {
    const first = addCatchable("hydrogen", 200, 180)
    click(200, 180)
    expect(lab().inventory).toEqual([{ uid: first, id: "hydrogen" }])
    expect(lab().spawns.some((item) => item.uid === first)).toBe(false)
    expect(lab().score).toBe(10)
    expect(lab().dex.hydrogen).toBe(true)
    const second = addCatchable("oxygen", 600, 300)
    send("touchStart", { index: 0, position: at(600, 300) })
    expect(lab().inventory.at(-1)).toEqual({ uid: second, id: "oxygen" })
    expect(lab().score).toBe(20)
    expect(Object.keys(lab().dex)).toHaveLength(2)
    send("catch", first)
    expect(lab().score).toBe(20)
  })

  test("a duplicate catch scores but does not duplicate its Dex entry", () => {
    send("catch", addCatchable("hydrogen"))
    send("catch", addCatchable("hydrogen"))
    expect(lab().inventory).toHaveLength(2)
    expect(lab().score).toBe(20)
    expect(Object.keys(lab().dex)).toEqual(["hydrogen"])
  })

  test("a full inventory rejects catches without losing the creature or awarding points", () => {
    arrangeInventory(Array(8).fill("iron"))
    const uid = addCatchable("oxygen")
    click(200, 180)
    expect(lab().inventory).toHaveLength(8)
    expect(lab().spawns.some((item) => item.uid === uid)).toBe(true)
    expect(lab().score).toBe(0)
    expect(lab().dex.oxygen).toBeUndefined()
    expect(lab().message.text).toContain("Inventory full")
  })

  test("selection accepts only inventory UIDs, toggles them, and holds at most two", () => {
    send("openFuse")
    const items = arrangeInventory(["hydrogen", "oxygen", "carbon"])
    for (const invalid of [-1, "missing", undefined])
      send("selectForFusion", invalid)
    expect(lab().selected).toEqual([])
    send("selectForFusion", items[0].uid)
    send("fuse")
    expect(lab().fusion).toBeNull()
    send("selectForFusion", items[1].uid)
    send("selectForFusion", items[2].uid)
    expect(lab().selected).toEqual([items[0].uid, items[1].uid])
    game.advance(MOTION.slide / 1000 + 0.05)
    click(trayX(2), TRAY_Y)
    expect(lab().detailId).toBe("carbon")
    expect(lab().selected).toEqual([items[0].uid, items[1].uid])
    expect(lab().inventory).toEqual(items)
    click(700, 542)
    expect(lab().detailId).toBeNull()
    send("selectForFusion", items[1].uid)
    expect(lab().selected).toEqual([items[0].uid])
  })

  test("enlarged tray card corners stay clickable when lifted without releasing a sample", () => {
    send("openFuse")
    const items = arrangeInventory(Array(8).fill("iron"))
    const x = trayX(7) + TRAY_CARD_WIDTH / 2 - 1
    const y = TRAY_Y - TRAY_CARD_HEIGHT / 2 + 1
    click(x, y)
    expect(lab().selected).toEqual([items[7].uid])
    send("touchStart", {
      index: 0,
      position: at(x, y - TRAY_SELECTED_LIFT),
    })
    expect(lab().selected).toEqual([])
    expect(lab().inventory).toEqual(items)
  })

  test.each(COMPOUNDS)(
    "fuses $id through the supplied tray and button hit regions",
    (compound) => {
      const items = arrangeInventory(compound.madeFrom)
      click(400, 570)
      expect(lab().screen).toBe("fuse")
      click(70, 478)
      click(164, 478)
      expect(lab().selected).toEqual(items.map((item) => item.uid))
      if (compound.id === "water")
        send("touchStart", { index: 0, position: at(...rectCenter(FUSE_RECT)) })
      else click(...rectCenter(FUSE_RECT))
      expect(lab().fusion.phase).toBe("merge")
      finishFusion()
      expect(lab().popup.id).toBe(compound.id)
      expect(lab().popup.answered).toBeNull()
      expect(lab().dex[compound.id]).toBe(true)
      expect(lab().inventory).toEqual([])
      expect(lab().score).toBe(50)
    },
  )

  test("fusion advances merge, cooking, flash, reveal, banner, then quiz and consumes only the pair once", () => {
    const [, , kept] = startFusion(["hydrogen", "oxygen", "iron"])
    expect(lab().fusion.phase).toBe("merge")
    expect(lab().inventory).toHaveLength(3)
    game.advance(MOTION.merge / 1000)
    expect(lab().fusion.phase).toBe("cook")
    expect(lab().inventory).toHaveLength(3)
    expect(lab().dex.water).toBeUndefined()
    expect(lab().score).toBe(0)
    game.advance(MOTION.cook / 1000)
    expect(lab().fusion.phase).toBe("flash")
    game.advance(MOTION.flash / 1000 + 0.02)
    expect(lab().fusion.phase).toBe("reveal")
    game.advance(MOTION.reveal / 1000 + 0.02)
    expect(lab().fusion.phase).toBe("banner")
    expect(lab().inventory).toEqual([kept])
    expect(lab().selected).toEqual([])
    expect(lab().dex.water).toBe(true)
    expect(lab().popup).toBeNull()
    expect(lab().score).toBe(50)
    game.advance(MOTION.banner / 1000 + 0.1)
    expect(lab().fusion).toBeNull()
    expect(lab().popup.id).toBe("water")
    game.advance(2)
    expect(lab().score).toBe(50)
    expect(lab().inventory).toEqual([kept])
  })

  test("an unsupported pair blocks repeat actions during feedback and preserves both cards and prior progress", () => {
    const priorProgress = {
      score: 220,
      streak: 2,
      bestStreak: 3,
      correctAnswers: 2,
      quizTotal: 4,
      dex: { water: true, hydrogen: true },
      popup: null,
    }
    Object.assign(lab(), structuredClone(priorProgress))
    const originals = startFusion(["iron", "sodium"])
    expect(lab().fusion.phase).toBe("noReaction")
    const start = lab().fusion.start
    for (const event of ["fuse", "openLab", "openDex", "releaseSelected"])
      send(event)
    expect(lab().fusion.phase).toBe("noReaction")
    expect(lab().fusion.start).toBe(start)
    expect(lab().screen).toBe("fuse")
    expect(lab().inventory).toEqual(originals)
    expect(lab()).toMatchObject(priorProgress)
    expect(lab().dex).toEqual(priorProgress.dex)
    game.advance(MOTION.noReaction / 1000 + 0.1)
    expect(lab().fusion).toBeNull()
    expect(lab().inventory).toEqual(originals)
    expect(lab().selected).toEqual([])
    expect(lab()).toMatchObject(priorProgress)
    expect(lab().dex).toEqual(priorProgress.dex)
    expect(lab().message.text).toContain("No reaction")
    send("selectForFusion", originals[0].uid)
    expect(lab().selected).toEqual([originals[0].uid])
    send("openLab")
    expect(lab().screen).toBe("lab")
  })

  test("reduced-motion failure returns both samples without a quiz and immediately restores controls", () => {
    send("motionPreference", true)
    const originals = startFusion(["iron", "sodium"])
    game.advance(0.1)
    expect(lab().fusion).toBeNull()
    expect(lab().inventory).toEqual(originals)
    expect(lab().selected).toEqual([])
    expect(lab().popup).toBeNull()
    expect(lab().score).toBe(0)
    expect(lab().dex).toEqual({})
    expect(lab().message.text).toContain("No reaction")
    send("selectForFusion", originals[1].uid)
    expect(lab().selected).toEqual([originals[1].uid])
    send("openLab")
    expect(lab().screen).toBe("lab")
  })

  test("releasing selected cards frees an otherwise stuck full inventory", () => {
    send("openFuse")
    const items = arrangeInventory(Array(8).fill("iron"))
    send("selectForFusion", items[0].uid)
    send("selectForFusion", items[1].uid)
    click(...rectCenter(RELEASE_RECT))
    expect(lab().inventory).toEqual(items.slice(2))
    expect(lab().selected).toEqual([])
    send("openLab")
    send("catch", addCatchable("oxygen"))
    expect(lab().inventory).toHaveLength(7)
    send("openFuse")
    send("selectForFusion", lab().inventory[0].uid)
    send("selectForFusion", lab().inventory.at(-1).uid)
    send("fuse")
    finishFusion()
    expect(lab().popup.id).toBe("rust")
  })

  test("correct answers award 100 then 120 points, lock the answer, and track the best streak", () => {
    startFusion(["hydrogen", "oxygen"])
    finishFusion()
    const before = lab().score
    click(500, 412)
    expect(lab().popup.answered).toBe(1)
    expect(lab().score - before).toBe(100)
    send("answerQuiz", 0)
    expect(lab().score - before).toBe(100)
    expect(lab().popup.answered).toBe(1)
    click(570, 542)
    expect(lab().popup).toBeNull()
    startFusion(["sodium", "chlorine"])
    finishFusion()
    const secondBefore = lab().score
    click(500, 354)
    expect(lab().score - secondBefore).toBe(120)
    expect(lab().streak).toBe(2)
    expect(lab().bestStreak).toBe(2)
  })

  test("a wrong quiz resets the streak but keeps the newly discovered creature", () => {
    startFusion(["hydrogen", "oxygen"])
    finishFusion()
    send("answerQuiz", 1)
    send("closePopup")
    startFusion(["sodium", "chlorine"])
    finishFusion()
    const before = lab().score
    send("answerQuiz", 1)
    expect(lab().popup.answered).toBe(1)
    expect(lab().streak).toBe(0)
    expect(lab().bestStreak).toBe(1)
    expect(lab().score).toBe(before)
    expect(lab().dex.salt).toBe(true)
  })

  test("invalid answers and early Continue cannot skip the quiz", () => {
    startFusion(["hydrogen", "oxygen"])
    finishFusion()
    for (const answer of [-1, 3, 0.5, "1", null, undefined])
      send("answerQuiz", answer)
    send("closePopup")
    click(570, 542)
    expect(lab().popup.answered).toBeNull()
    expect(lab().popup.id).toBe("water")
    expect(lab().streak).toBe(0)
  })

  test("repeat fusions practise the quiz without awarding another new-compound bonus", () => {
    startFusion(["hydrogen", "oxygen"])
    finishFusion()
    send("answerQuiz", 1)
    send("closePopup")
    const score = lab().score
    startFusion(["oxygen", "hydrogen"])
    finishFusion()
    expect(lab().score).toBe(score)
    expect(Object.keys(lab().dex)).toEqual(["water"])
    expect(lab().popup.answered).toBeNull()
  })

  test("cooking and quiz dialogs block navigation, catches, selection, release, and new fusions", () => {
    startFusion(["hydrogen", "oxygen"])
    game.advance(MOTION.merge / 1000)
    expect(lab().fusion.phase).toBe("cook")
    const inventory = structuredClone(lab().inventory)
    const extra = addCatchable("carbon")
    for (const [event, payload] of [
      ["openLab"],
      ["openDex"],
      ["catch", extra],
      ["selectForFusion", 999],
      ["releaseSelected"],
      ["fuse"],
    ])
      send(event, payload)
    expect(lab().screen).toBe("fuse")
    expect(lab().inventory).toEqual(inventory)
    expect(lab().detailId).toBeNull()
    expect(lab().fusion.phase).toBe("cook")
    finishFusion()
    for (const event of [
      "openLab",
      "openDex",
      "openFuse",
      "releaseSelected",
      "fuse",
    ])
      send(event)
    send("catch", extra)
    expect(lab().screen).toBe("fuse")
    expect(lab().inventory).toEqual([])
    expect(lab().popup.id).toBe("water")
  })

  test("reduced-motion mode completes cooking without waiting or losing the quiz", () => {
    send("motionPreference", true)
    startFusion(["hydrogen", "oxygen"])
    game.advance(0.2)
    expect(lab().fusion).toBeNull()
    expect(lab().popup.id).toBe("water")
    expect(lab().popup.answered).toBeNull()
    expect(lab().inventory).toEqual([])
    expect(lab().dex.water).toBe(true)
    expect(lab().score).toBe(50)
  })

  test("card inspection opens Lab tray and owned Fuse samples, supports switching cards, and rejects unknown or locked entries", () => {
    const [first, second] = arrangeInventory(["hydrogen", "oxygen"])
    for (const invalid of [-1, "missing", undefined])
      send("inspectSample", invalid)
    for (const invalid of [
      "unknown",
      "constructor",
      "__proto__",
      "water",
      undefined,
    ])
      send("inspectCard", invalid)
    expect(lab().detailId).toBeNull()
    click(trayX(0), TRAY_Y)
    expect(lab().detailId).toBe("hydrogen")
    send("openFuse")
    expect(lab().screen).toBe("lab")
    send("inspectCard", "oxygen")
    expect(lab().detailId).toBe("oxygen")
    send("restart")
    expect(lab().inventory).toEqual([first, second])
    click(700, 542)
    expect(lab().detailId).toBeNull()
    send("openFuse")
    send("inspectSample", second.uid)
    expect(lab().screen).toBe("fuse")
    expect(lab().detailId).toBe("oxygen")
    expect(lab().inventory).toEqual([first, second])
  })

  test("busy tray inspection pauses cooking, resumes safely, and keeps the quiz card readable without acting underneath", () => {
    const originals = startFusion(["hydrogen", "oxygen", "iron"])
    game.advance(MOTION.merge / 1000)
    expect(lab().fusion.phase).toBe("cook")
    click(trayX(0), TRAY_Y)
    expect(lab().detailId).toBe("hydrogen")
    const pausedFusion = structuredClone(lab().fusion)
    const pausedNow = lab().now
    const pausedClock = lab().clock
    game.advance(5)
    expect(lab().fusion).toEqual(pausedFusion)
    expect(lab().now).toBe(pausedNow)
    expect(lab().clock).toBe(pausedClock)
    for (const event of ["fuse", "releaseSelected", "openLab", "openDex"])
      send(event)
    expect(lab().screen).toBe("fuse")
    expect(lab().inventory).toEqual(originals)
    expect(lab().score).toBe(0)
    send("inspectCard", "oxygen")
    expect(lab().detailId).toBe("oxygen")
    click(700, 542)
    expect(lab().detailId).toBeNull()
    finishFusion()
    click(190, 300)
    expect(lab().detailId).toBe("water")
    click(500, 412)
    send("answerQuiz", QUIZ.water.answer)
    send("closePopup")
    send("restart")
    expect(lab().popup).toEqual({ id: "water", answered: null })
    expect(lab().score).toBe(50)
    expect(lab().inventory).toEqual([originals[2]])
    click(700, 542)
    expect(lab().detailId).toBeNull()
    send("answerQuiz", QUIZ.water.answer)
    expect(lab().popup.answered).toBe(QUIZ.water.answer)
    click(190, 300)
    expect(lab().detailId).toBe("water")
    send("closePopup")
    expect(lab().popup).not.toBeNull()
    click(190, 300)
    expect(lab().detailId).toBeNull()
    send("closePopup")
    expect(lab().popup).toBeNull()
    expect(lab().score).toBe(150)
  })

  test("a visible reveal card opens before discovery and pauses consumption until its close-up closes", () => {
    const originals = startFusion(["hydrogen", "oxygen"])
    game.advance((MOTION.merge + MOTION.cook + MOTION.flash) / 1000 + 0.08)
    expect(lab().fusion.phase).toBe("reveal")
    click(400, 215)
    expect(lab().detailId).toBe("water")
    game.advance(5)
    expect(lab().fusion.phase).toBe("reveal")
    expect(lab().inventory).toEqual(originals)
    expect(lab().dex.water).toBeUndefined()
    expect(lab().score).toBe(0)
    send("inspectCard", "methane")
    expect(lab().detailId).toBe("water")
    send("closeCard")
    finishFusion()
    expect(lab().popup.id).toBe("water")
    expect(lab().inventory).toEqual([])
    expect(lab().dex.water).toBe(true)
    expect(lab().score).toBe(50)
  })

  test("a stale selection cannot crash or consume unrelated inventory", () => {
    send("openFuse")
    const [item] = arrangeInventory(["hydrogen"])
    lab().selected = [item.uid, -99]
    expect(() => send("fuse")).not.toThrow()
    expect(lab().fusion).toBeNull()
    expect(lab().inventory).toEqual([item])
  })

  test("Dex pops new entries once and lets the player inspect only owned cards", () => {
    send("catch", addCatchable("hydrogen"))
    send("openDex")
    expect(lab().dexNew).toEqual(["hydrogen"])
    send("dexInspect", "water")
    expect(lab().detailId).toBeNull()
    expect(lab().dex.water).toBeUndefined()
    expect(lab().message.text).toContain("Fuse a new pair")
    click(120, 150)
    expect(lab().detailId).toBe("hydrogen")
    send("openLab")
    expect(lab().screen).toBe("dex")
    click(700, 542)
    expect(lab().detailId).toBeNull()
    send("openLab")
    send("openDex")
    expect(lab().dexNew).toEqual([])
  })

  test("catching and fusing all ten recipes fills all twenty Dex entries even with a final wrong answer", () => {
    for (const [index, compound] of COMPOUNDS.entries()) {
      send("openLab")
      for (const id of compound.madeFrom) send("catch", addCatchable(id))
      send("openFuse")
      for (const item of lab().inventory) send("selectForFusion", item.uid)
      send("fuse")
      finishFusion()
      expect(lab().dex[compound.id]).toBe(true)
      const final = index === COMPOUNDS.length - 1
      const answer = final
        ? (QUIZ[compound.id].answer + 1) % 3
        : QUIZ[compound.id].answer
      send("answerQuiz", answer)
      if (final) {
        expect(Object.keys(lab().dex)).toHaveLength(20)
        expect(lab().completed).toBe(false)
      }
      send("closePopup")
      expect(lab().completed).toBe(final)
    }
    expect(Object.keys(lab().dex).sort()).toEqual(
      ALL.map((item) => item.id).sort(),
    )
    expect(lab().streak).toBe(0)
    expect(lab().score).toBe(2320)
    click(150, 316)
    expect(lab().detailId).toBe(COMPLETION_CARDS[0])
    send("restart")
    expect(lab().completed).toBe(true)
    expect(lab().score).toBe(2320)
    click(700, 542)
    expect(lab().detailId).toBeNull()
    click(500, 492)
    expect(lab().completionDismissed).toBe(true)
    expect(lab().screen).toBe("dex")
  })

  test("Restart clears collection, inventory, scores and animations while preserving preferences", () => {
    startFusion(["hydrogen", "oxygen"])
    finishFusion()
    send("answerQuiz", 1)
    send("closePopup")
    lab().isMuted = true
    lab().reducedMotion = true
    send("restart")
    expect(lab().screen).toBe("lab")
    expect(lab().inventory).toEqual([])
    expect(lab().selected).toEqual([])
    expect(lab().dex).toEqual({})
    expect(lab().popup).toBeNull()
    expect(lab().fusion).toBeNull()
    expect(lab().score).toBe(0)
    expect(lab().streak).toBe(0)
    expect(lab().bestStreak).toBe(0)
    expect(lab().completed).toBe(false)
    expect(lab().isMuted).toBe(true)
    expect(lab().reducedMotion).toBe(true)
  })

  test("the development helper validates elements and respects inventory capacity", () => {
    vi.stubEnv("DEV", true)
    send("devGive", [
      "hydrogen",
      "unknown",
      "water",
      "constructor",
      "__proto__",
      "oxygen",
    ])
    expect(lab().inventory.map((item) => item.id)).toEqual([
      "hydrogen",
      "oxygen",
    ])
    expect(Object.keys(lab().dex)).toEqual(["hydrogen", "oxygen"])
    send("devGive", Array(8).fill("iron"))
    expect(lab().inventory).toHaveLength(8)
    send("devGive", ["sulfur"])
    expect(lab().dex.sulfur).toBeUndefined()
  })

  test("the development helper cannot add creatures in production", () => {
    vi.stubEnv("DEV", false)
    send("devGive", ["hydrogen", "oxygen"])
    expect(lab().inventory).toEqual([])
    expect(lab().dex).toEqual({})
  })
  test("the illustrated discovery panel opens the Dex with mouse or touch", () => {
    send("openFuse")
    click(...rectCenter(FUSION_DEX_RECT))
    expect(lab().screen).toBe("dex")
    send("openFuse")
    send("touchStart", {
      index: 0,
      position: at(...rectCenter(FUSION_DEX_RECT)),
    })
    expect(lab().screen).toBe("dex")
  })

  test("filled cauldron slots remove their ingredient and shift the remaining selection into slot A", () => {
    send("openFuse")
    const items = arrangeInventory(["hydrogen", "oxygen"])
    for (const item of items) send("selectForFusion", item.uid)
    game.advance(MOTION.slide / 1000 + 0.05)
    click(...SLOT_A)
    expect(lab().selected).toEqual([items[1].uid])
    expect(lab().inventory).toEqual(items)
    click(...SLOT_B)
    expect(lab().selected).toEqual([items[1].uid])
    send("touchStart", { index: 0, position: at(...SLOT_A) })
    expect(lab().selected).toEqual([])
    expect(lab().inventory).toEqual(items)
  })
})
