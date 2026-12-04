// Element Fusion Lab - one "Lab" entity holds the whole game state.
// Inglorious calls each handler with a mutable draft of the entity;
// the render function only reads state and draws.
import { v } from "@inglorious/utils/v.js"

import { fusionIngredientPose, fusionShakeX, MOTION } from "./anim.js"
import { preloadAll } from "./cards.js"
import { ALL, BY_ID, ELEMENTS, fuse, QUIZ, rollSpawn } from "./data.js"
import {
  COMPLETION_CARDS,
  DEMO_START,
  FUSE_RECT,
  FUSION_DEX_RECT,
  H,
  MAX_INVENTORY,
  MAX_SPAWNS,
  NAV,
  RELEASE_RECT,
  SLOT_A,
  SLOT_B,
  SPAWN_EVERY,
  SPAWN_LIFE,
  TRAY_CARD_HEIGHT,
  TRAY_CARD_WIDTH,
  TRAY_SELECTED_LIFT,
  TRAY_Y,
  trayX,
  W,
} from "./layout.js"
import { renderLab } from "./screens.js"

preloadAll(ALL.map((i) => i.id))

const inside = (px, py, x, y, w, h) =>
  px >= x && px <= x + w && py >= y && py <= y + h
// Inglorious world is y-up from the bottom; convert to canvas pixels.
const toScreen = (position) => [position[0], H - position[2]]

const Lab = {
  render: renderLab,

  // ---------- time ----------
  update(lab, dt) {
    // A close-up is read-only: freeze the exact animation and quiz underneath.
    if (lab.detailId) return
    const step = Number.isFinite(dt) ? Math.max(0, Math.min(dt, 0.05)) : 0
    lab.clock += step // seconds; a backgrounded tab must not launch creatures off-screen
    lab.now = lab.clock * 1000 // ms, used by animations
    if (lab.message && lab.now > lab.message.until) lab.message = null
    advanceFusion(lab)

    if (!canInteract(lab, "lab")) {
      lab.spawns.forEach((s) => (s.born += step))
      return
    }
    lab.spawnTimer -= step
    if (lab.spawnTimer <= 0 && lab.spawns.length < MAX_SPAWNS) {
      lab.spawnTimer = SPAWN_EVERY
      spawn(lab)
    }
    lab.spawns.forEach((s) => {
      s.x += s.vx * step
      s.y += s.vy * step
      if (s.x < 50 || s.x > W - 50) {
        s.x = Math.max(50, Math.min(W - 50, s.x))
        s.vx = -s.vx
      }
      if (s.y < 90 || s.y > 400) {
        s.y = Math.max(90, Math.min(400, s.y))
        s.vy = -s.vy
      }
    })
    lab.spawns = lab.spawns.filter((s) => lab.clock - s.born < SPAWN_LIFE)
  },

  // ---------- input: mouse and touch both become a click ----------
  mouseMove(lab, position) {
    lab.mouse = toScreen(position)
  },
  mouseClick(lab, position, api) {
    click(lab, toScreen(position), api)
  },
  touchStart(lab, { position }, api) {
    click(lab, toScreen(position), api)
  },

  // ---------- game events ----------
  spawn(lab) {
    if (canInteract(lab, "lab") && lab.spawns.length < MAX_SPAWNS) spawn(lab)
  },

  catch(lab, uid) {
    if (!canInteract(lab, "lab")) return
    const s = lab.spawns.find((c) => c.uid === uid)
    if (!s) return
    if (lab.inventory.length >= MAX_INVENTORY)
      return say(lab, "Inventory full - go Fuse!")
    lab.spawns = lab.spawns.filter((c) => c.uid !== uid)
    lab.inventory.push({ uid, id: s.id })
    lab.score += 10
    lab.notice = "catch"
    if (!lab.dex[s.id]) {
      lab.dex[s.id] = true
      say(lab, `Caught ${BY_ID[s.id].name}! New Dex entry`)
    } else say(lab, `Caught ${BY_ID[s.id].name}`)
  },

  selectForFusion(lab, uid) {
    if (
      !canInteract(lab, "fuse") ||
      !lab.inventory.some((item) => item.uid === uid)
    )
      return
    if (lab.selected.includes(uid)) {
      lab.selected = lab.selected.filter((u) => u !== uid)
    } else if (lab.selected.length < 2) {
      lab.selected.push(uid)
      lab.slideStart[uid] = lab.now
    }
  },

  fuse(lab) {
    if (lab.selected.length !== 2 || !canInteract(lab, "fuse")) return
    const ingredients = lab.selected.map((u) =>
      lab.inventory.find((i) => i.uid === u),
    )
    if (ingredients.some((item) => !item || !isElement(item.id))) return
    const [a, b] = ingredients.map((item) => item.id)
    const result = fuse(a, b)
    lab.fusion = result
      ? {
          phase: "merge",
          start: lab.now,
          a,
          b,
          uids: [...lab.selected],
          result: result.id,
        }
      : { phase: "noReaction", start: lab.now, a, b, result: null }
    lab.notice = result ? "fusion" : "no-reaction"
    lab.revision++
  },

  releaseSelected(lab) {
    if (!canInteract(lab, "fuse") || !lab.selected.length) return
    lab.inventory = lab.inventory.filter(
      (item) => !lab.selected.includes(item.uid),
    )
    lab.selected = []
    lab.slideStart = {}
    say(lab, "Samples released. Catch another pair in the Lab.")
  },

  answerQuiz(lab, index) {
    const p = lab.popup
    if (
      !p ||
      lab.detailId ||
      p.answered !== null ||
      !Number.isInteger(index) ||
      index < 0 ||
      index > 2
    )
      return
    p.answered = index
    lab.quizTotal++
    if (index === QUIZ[p.id].answer) {
      lab.correctAnswers++
      lab.streak += 1
      lab.bestStreak = Math.max(lab.bestStreak, lab.streak)
      lab.score += 100 + 20 * (lab.streak - 1)
      lab.notice = "correct"
    } else {
      lab.streak = 0 // wrong answers still unlock the creature
      lab.notice = "incorrect"
    }
    lab.revision++
  },

  // Demo/test helper: put these element ids in the inventory.
  // e.g. engine.notify("devGive", ["hydrogen", "oxygen"]) from the console.
  devGive(lab, ids) {
    if (!import.meta.env.DEV || !Array.isArray(ids) || !canInteract(lab)) return
    ids.forEach((id) => {
      if (!isElement(id) || lab.inventory.length >= MAX_INVENTORY) return
      lab.inventory.push({ uid: lab.nextUid++, id })
      lab.dex[id] = true
    })
  },

  closePopup(lab) {
    if (lab.detailId || !lab.popup || lab.popup.answered === null) return
    lab.popup = null
    if (ALL.every((item) => lab.dex[item.id]) && !lab.completed) {
      lab.completed = true
      lab.notice = "win"
      lab.revision++
    }
  },
  openLab(lab) {
    if (!canInteract(lab)) return
    lab.screen = "lab"
  },
  openFuse(lab) {
    if (!canInteract(lab)) return
    lab.screen = "fuse"
  },
  openDex(lab) {
    if (!canInteract(lab)) return
    lab.screen = "dex"
    lab.dexOpenedAt = lab.now
    lab.dexNew = Object.keys(lab.dex).filter((id) => !lab.dexSeen.includes(id))
    lab.dexSeen = Object.keys(lab.dex)
  },
  dexInspect(lab, id) {
    if (!canInteract(lab, "dex") || !ALL.some((item) => item.id === id)) return
    if (lab.dex[id]) inspectCard(lab, id)
    else
      say(
        lab,
        isElement(id)
          ? "Catch this element in the Lab to reveal its card."
          : "Fuse a new pair of elements to discover this compound.",
        2400,
      )
  },
  inspectSample(lab, uid) {
    const sample = lab.inventory.find((item) => item.uid === uid)
    if (sample) inspectCard(lab, sample.id)
  },
  inspectCard(lab, id) {
    inspectCard(lab, id)
  },
  closeCard(lab) {
    lab.detailId = null
  },
  dismissCompletion(lab) {
    if (!lab.completed) return
    lab.completionDismissed = true
    lab.screen = "dex"
    lab.dexOpenedAt = lab.now
    lab.dexNew = Object.keys(lab.dex).filter((id) => !lab.dexSeen.includes(id))
    lab.dexSeen = Object.keys(lab.dex)
  },
  restart(lab) {
    if (lab.fusion || lab.popup || lab.detailId) return
    const { isMuted, reducedMotion } = lab
    Object.assign(lab, initialLab(), { isMuted, reducedMotion })
  },
  soundToggle(lab) {
    lab.isMuted = !lab.isMuted
  },
  motionPreference(lab, value) {
    lab.reducedMotion = Boolean(value)
  },
}

function isElement(id) {
  return ELEMENTS.some((element) => element.id === id)
}

function inspectCard(lab, id) {
  if (!ALL.some((item) => item.id === id)) return
  const f = lab.fusion
  const visibleResult =
    f && ["reveal", "banner"].includes(f.phase) && f.result === id
  if (
    lab.dex[id] ||
    lab.inventory.some((item) => item.id === id) ||
    f?.a === id ||
    f?.b === id ||
    visibleResult ||
    lab.popup?.id === id
  )
    lab.detailId = id
}

function canInteract(lab, screen) {
  return (
    (!screen || lab.screen === screen) &&
    !lab.fusion &&
    !lab.popup &&
    !lab.detailId &&
    !(lab.completed && !lab.completionDismissed)
  )
}

function spawn(lab) {
  const e = BY_ID[DEMO_START[lab.spawnCount]] ?? rollSpawn()
  lab.spawnCount += 1
  lab.spawns.push({
    uid: lab.nextUid++,
    id: e.id,
    x: 80 + Math.random() * (W - 160),
    y: 110 + Math.random() * 270,
    vx: (Math.random() - 0.5) * 80,
    vy: (Math.random() - 0.5) * 60,
    born: lab.clock,
  })
}

function say(lab, text, ms = 1500) {
  lab.message = { text, until: lab.now + ms }
  lab.revision++
}

// Fusion state machine: ingredients enter the liquid, cook, then reveal a card.
function advanceFusion(lab) {
  const f = lab.fusion
  if (!f) return
  const t = lab.now - f.start
  const duration = (value) => (lab.reducedMotion ? 0 : value)
  if (f.phase === "merge" && t >= duration(MOTION.merge)) {
    next(f, "cook", lab.now)
    lab.notice = "cook"
    lab.revision++
  } else if (f.phase === "cook" && t >= duration(MOTION.cook))
    next(f, "flash", lab.now)
  else if (f.phase === "flash" && t >= duration(MOTION.flash)) {
    next(f, "reveal", lab.now)
    lab.notice = "discovery"
    lab.revision++
  } else if (f.phase === "reveal" && t >= duration(MOTION.reveal)) {
    next(f, "banner", lab.now)
    const isNew = !lab.dex[f.result]
    lab.dex[f.result] = true
    if (isNew) lab.score += 50
    f.isNew = isNew
    // the two ingredients are used up
    lab.inventory = lab.inventory.filter((i) => !f.uids.includes(i.uid))
    lab.selected = []
    lab.slideStart = {}
  } else if (f.phase === "banner" && t >= duration(MOTION.banner)) {
    lab.popup = { id: f.result, answered: null }
    lab.fusion = null
  } else if (f.phase === "noReaction" && t >= duration(MOTION.noReaction)) {
    say(lab, "No reaction — both samples kept. Try another pair.", 2400)
    lab.selected = []
    lab.fusion = null
  }
}
const next = (f, phase, now) => Object.assign(f, { phase, start: now })

// ---------- hit testing: decide which event a click means ----------
function click(lab, [x, y], api) {
  x -= fusionShakeX(lab)
  if (lab.detailId) {
    if (inside(x, y, 650, 520, 100, 44) || inside(x, y, 55, 81, 320, 427))
      api.notify("closeCard")
    return
  }
  if (lab.popup) {
    const p = lab.popup
    if (inside(x, y, 55, 120, 270, 360)) {
      api.notify("inspectCard", p.id)
      return
    }
    if (p.answered === null) {
      QUIZ[p.id].choices.forEach((_, i) => {
        if (inside(x, y, 380, 330 + i * 58, 380, 48))
          api.notify("answerQuiz", i)
      })
    } else if (inside(x, y, 480, 520, 180, 44)) api.notify("closePopup")
    return
  }
  if (lab.completed && !lab.completionDismissed) {
    for (const [index, id] of COMPLETION_CARDS.entries()) {
      const angle = lab.reducedMotion ? 0 : Math.sin(index) * 0.04
      const dx = x - (150 + index * 100)
      const dy = y - 316
      if (
        inside(
          dx * Math.cos(angle) + dy * Math.sin(angle),
          dy * Math.cos(angle) - dx * Math.sin(angle),
          -41.5,
          -55.5,
          83,
          111,
        )
      ) {
        api.notify("inspectCard", id)
        return
      }
    }
    if (inside(x, y, 220, 470, 180, 44)) api.notify("restart")
    else if (inside(x, y, 420, 470, 180, 44)) api.notify("dismissCompletion")
    return
  }
  if (lab.fusion) {
    const f = lab.fusion
    if (
      ["reveal", "banner"].includes(f.phase) &&
      inside(x, y, 310, 95, 180, 240)
    ) {
      api.notify("inspectCard", f.result)
      return
    }
    for (const [index, uid] of lab.selected.entries()) {
      const pose = fusionIngredientPose(lab, uid, index)
      if (
        pose &&
        inside(
          x,
          y,
          pose.x - 75 * pose.scale,
          pose.y - 100 * pose.scale,
          150 * pose.scale,
          200 * pose.scale,
        )
      ) {
        api.notify("inspectSample", uid)
        return
      }
    }
    const sample = traySampleAt(lab, x, y)
    if (sample) api.notify("inspectSample", sample.uid)
    return
  }
  NAV.forEach((n) => {
    if (inside(x, y, n.x, 548, 200, 44)) api.notify(n.event)
  })
  if (lab.screen === "lab") {
    const sample = traySampleAt(lab, x, y)
    if (sample) {
      api.notify("inspectSample", sample.uid)
      return
    }
    const hit = lab.spawns.find((s) => Math.hypot(s.x - x, s.y - y) < 40)
    if (hit) api.notify("catch", hit.uid)
  } else if (lab.screen === "fuse") {
    if (inside(x, y, ...FUSION_DEX_RECT)) {
      api.notify("openDex")
      return
    }
    if (inside(x, y, ...RELEASE_RECT)) {
      api.notify("releaseSelected")
      return
    }
    for (const [index, uid] of lab.selected.entries()) {
      const [sx, sy] = index === 0 ? SLOT_A : SLOT_B
      const pose = fusionIngredientPose(lab, uid, index)
      if (
        inside(x, y, sx - 24, sy - 32, 48, 64) ||
        (pose &&
          inside(
            x,
            y,
            pose.x - pose.scale * 75,
            pose.y - pose.scale * 100,
            pose.scale * 150,
            pose.scale * 200,
          ))
      ) {
        api.notify("selectForFusion", uid)
        return
      }
    }
    const sample = traySampleAt(lab, x, y)
    if (sample) {
      if (lab.selected.length === 2 && !lab.selected.includes(sample.uid))
        api.notify("inspectCard", sample.id)
      else api.notify("selectForFusion", sample.uid)
    }
    if (inside(x, y, ...FUSE_RECT)) api.notify("fuse")
  } else if (lab.screen === "dex") {
    ALL.forEach((item, n) => {
      const cx = 120 + (n % 10) * 62
      const cy = n < 10 ? 150 : 340
      if (inside(x, y, cx - 28, cy - 37.5, 56, 75))
        api.notify("dexInspect", item.id)
    })
  }
}

function traySampleAt(lab, x, y) {
  return lab.inventory.find((item, index) => {
    const lift = lab.selected.includes(item.uid) ? TRAY_SELECTED_LIFT : 0
    return inside(
      x,
      y,
      trayX(index) - TRAY_CARD_WIDTH / 2,
      TRAY_Y - lift - TRAY_CARD_HEIGHT / 2,
      TRAY_CARD_WIDTH,
      TRAY_CARD_HEIGHT,
    )
  })
}

export default {
  types: { Game: {}, Lab },
  entities: {
    game: {
      type: "Game",
      devMode: false,
      size: v(W, H),
      backgroundColor: "#1d1f33",
    },
    lab: initialLab(),
  },
}

function initialLab() {
  return {
    type: "Lab",
    position: v(0, 0, H), // top-left corner, so we draw in plain canvas pixels
    layer: 0,
    nextUid: 1,
    clock: 0,
    now: 0,
    screen: "lab", // "lab" | "fuse" | "dex"
    spawns: [], // { uid, id, x, y, vx, vy, born }
    spawnTimer: 0.3,
    spawnCount: 0,
    inventory: [], // { uid, id }
    selected: [], // up to 2 inventory uids
    slideStart: {}, // uid -> ms, for the slide-to-slot animation
    fusion: null, // { phase, start, a, b, result }
    popup: null, // { id, answered }
    dex: {}, // id -> true
    dexSeen: [],
    dexNew: [],
    dexOpenedAt: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    correctAnswers: 0,
    quizTotal: 0,
    completed: false,
    completionDismissed: false,
    detailId: null,
    isMuted: false,
    reducedMotion: false,
    notice: "",
    revision: 0,
    mouse: [-1, -1],
    message: null,
  }
}
