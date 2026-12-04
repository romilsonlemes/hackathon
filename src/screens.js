import { renderSystemCursor } from "@inglorious/renderer-2d/mouse.js"

import {
  drawCauldronCooking,
  drawFlash,
  drawFusionOutcome,
  ease,
  flip,
  fusionIngredientPose,
  fusionShakeX,
  hoverPose,
  MOTION,
  progress,
  withTransform,
} from "./anim.js"
import {
  drawCard,
  drawCreature,
  getImage,
  roundRect,
  wrapText,
} from "./cards.js"
import { ALL, BY_ID, pretty, QUIZ, RARITY } from "./data.js"
import {
  CENTRE,
  COMPLETION_CARDS,
  FUSE_RECT,
  FUSION_DEX_RECT,
  H,
  NAV,
  RELEASE_RECT,
  SLOT_A,
  SLOT_B,
  SPAWN_LIFE,
  TRAY_CARD_HEIGHT,
  TRAY_CARD_WIDTH,
  TRAY_SELECTED_LIFT,
  TRAY_Y,
  trayX,
  W,
} from "./layout.js"

const INK = "#29466b"
const PURPLE = "#7452a6"
const FUSION_ART = `${import.meta.env?.BASE_URL || "/"}art/fusion-reference.webp`
const FONT = '"Trebuchet MS", sans-serif'

// Draw only: the Lab entity owns all state, clicks, scoring, and animation times.
export function renderLab(lab, ctx) {
  const now = lab.now,
    f = lab.fusion
  ctx.save()
  ctx.translate(fusionShakeX(lab), 0)
  if (lab.screen === "fuse") drawFuseScreen(lab, ctx)
  else {
    drawBackground(ctx, lab.screen)
    if (lab.screen === "lab") drawLabScreen(lab, ctx)
    if (lab.screen === "dex") drawDexScreen(lab, ctx)
  }
  ctx.restore()
  ctx.save()
  // One stationary header for every screen, including during cauldron wobble.
  drawHud(lab, ctx)
  drawNav(lab, ctx)
  if (lab.message)
    banner(
      ctx,
      lab.message.text,
      W / 2,
      lab.screen === "fuse" ? 372 : 96,
      "#fff1b7",
    )
  if (f?.phase === "flash")
    drawFlash(ctx, now, f.start, W, H, { reducedMotion: lab.reducedMotion })
  if (lab.popup) drawPopup(lab, ctx)
  else if (lab.completed && !lab.completionDismissed && !f)
    drawCompletion(lab, ctx)
  if (lab.detailId) drawDetail(lab, ctx)
  ctx.restore()
  renderSystemCursor({ cursor: "hand" }, ctx)
}

function drawBackground(ctx, screen) {
  const gradient = ctx.createLinearGradient(0, 44, 0, 540)
  gradient.addColorStop(0, "#e1f5ff")
  gradient.addColorStop(0.55, "#acd6e8")
  gradient.addColorStop(1, "#80b3d0")
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, W, H)
  ctx.save()
  ctx.globalAlpha = 0.22
  ctx.strokeStyle = "#ffffff"
  ctx.lineWidth = 1
  for (let x = 15; x < W; x += 48) {
    ctx.beginPath()
    ctx.moveTo(x, 44)
    ctx.lineTo(x, 421)
    ctx.stroke()
  }
  for (let y = 78; y < 422; y += 45) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(W, y)
    ctx.stroke()
  }
  ctx.restore()
  if (screen !== "dex") {
    panel(ctx, 21, 95, 130, 7, 3, "#80a6b9")
    bottle(ctx, 38, 92, 24, 29, "#bb97d4")
    bottle(ctx, 72, 92, 20, 36, "#a8cf82")
    bottle(ctx, 104, 92, 21, 25, "#eba57b")
    panel(ctx, 649, 95, 132, 7, 3, "#80a6b9")
    bottle(ctx, 665, 92, 20, 31, "#97b9e6")
    bottle(ctx, 696, 92, 22, 24, "#d6b2d9")
    bottle(ctx, 729, 92, 25, 35, "#7fc8b8")
    panel(ctx, 0, 365, 800, 56, 0, "#cce9ee")
    ctx.fillStyle = "#9ec6d5"
    ctx.fillRect(0, 365, 800, 3)
    drawBook(ctx, 30, 371, "#68a6a5", "CHEMISTRY")
    drawBook(ctx, 37, 389, "#bba8ca", "FIELD NOTES")
    drawPlant(ctx, 749, 370)
  }
  ctx.fillStyle = "#edfbff"
  ctx.fillRect(0, 534, W, 66)
  ctx.fillStyle = "#bfd8e8"
  ctx.fillRect(0, 534, W, 1)
}

function drawHud(lab, ctx) {
  ctx.fillStyle = "#fffdfa"
  ctx.fillRect(0, 0, W, 44)
  ctx.fillStyle = "#cfdaec"
  ctx.fillRect(0, 43, W, 1)
  label(ctx, "ELEMENT FUSION LAB", 18, 22, 16, "#4b347b", "left", 900)
  const count = Object.keys(lab.dex).length
  hudPill(ctx, 405, 7, 117, "★", `Score ${lab.score}`, "#f0b94b")
  hudPill(ctx, 529, 7, 112, "ϟ", `Streak ${lab.streak}`, "#9d72c6")
  hudPill(ctx, 648, 7, 136, "◆", `Dex ${count}/20`, "#7287bc")
  if (
    lab.screen === "fuse" &&
    inside(lab.mouse, ...FUSION_DEX_RECT) &&
    !lab.fusion
  ) {
    ctx.save()
    roundRect(ctx, ...FUSION_DEX_RECT, 10)
    ctx.strokeStyle = "#a879db8c"
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.restore()
  }
}

function hudPill(ctx, x, y, width, icon, text, color) {
  panel(ctx, x, y, width, 30, 10, "#f3f2fa", "#e7e0f0")
  label(ctx, icon, x + 14, y + 15, 16, color, "center", 900)
  label(ctx, text, x + 28, y + 15, 12, "#61577d", "left", 800)
}

function drawNav(lab, ctx) {
  NAV.forEach((n, index) => {
    const active = lab.screen === n.event.slice(4).toLowerCase()
    const hover = inside(lab.mouse, n.x, 548, 200, 44)
    ctx.save()
    if (lab.fusion) ctx.globalAlpha = 0.6
    panel(ctx, n.x, 551, 200, 44, 12, active ? "#75afca" : "#c9d9e7")
    panel(
      ctx,
      n.x,
      548,
      200,
      44,
      12,
      active ? "#bdefff" : hover ? "#fff" : "#f9fdff",
      active ? "#69bbdf" : "#bcd3e5",
      2,
    )
    label(
      ctx,
      `${String(index + 1).padStart(2, "0")}`,
      n.x + 22,
      570,
      10,
      active ? "#4891b4" : "#a7bbcf",
      "center",
      900,
    )
    label(
      ctx,
      n.label === "Dex"
        ? "Creature Dex"
        : n.label === "Lab"
          ? "Catch in the Lab"
          : "Fusion Cauldron",
      n.x + 110,
      570,
      14,
      active ? "#215574" : "#677c9d",
      "center",
      900,
    )
    ctx.restore()
  })
}

function drawTray(lab, ctx, selectable) {
  panel(ctx, 0, 422, W, 112, 0, "#e9f7fc")
  ctx.fillStyle = "#bad9e8"
  ctx.fillRect(0, 422, W, 2)
  for (let i = 0; i < 8; i++) {
    const cx = trayX(i)
    panel(ctx, cx - 43, 424, 86, 110, 9, "#d6edf6", "#c1dfeb")
    label(ctx, "+", cx, 478, 21, "#a1c3d5", "center", 500)
  }
  lab.inventory.forEach((item, i) => {
    const cx = trayX(i),
      selected = lab.selected.includes(item.uid)
    const hover =
      selectable && !lab.reducedMotion
        ? hoverPose(
            lab.mouse[0],
            lab.mouse[1],
            cx,
            TRAY_Y,
            TRAY_CARD_WIDTH,
            TRAY_CARD_HEIGHT,
          )
        : {}
    const lift = selected ? -TRAY_SELECTED_LIFT : Math.max(-4, hover.lift ?? 0)
    withTransform(
      ctx,
      cx,
      TRAY_Y + lift,
      {
        rotate: selected ? 0 : (hover.rotate ?? 0),
        glow: selected ? "#ffd166" : null,
        glowSize: 18,
      },
      (c) => card(c, item.id, TRAY_CARD_WIDTH, TRAY_CARD_HEIGHT, lab),
    )
    if (selected) {
      circle(ctx, cx + 34, TRAY_Y + lift - 46, 7, "#ffe173")
      label(ctx, "✓", cx + 34, TRAY_Y + lift - 46, 9, "#776026", "center", 900)
    }
  })
  if (!lab.inventory.length) {
    panel(ctx, 190, 454, 420, 45, 14, "#f7fdfff0", "#cee1eb")
    label(
      ctx,
      "Your tray is empty. Catch a few friends in the Lab!",
      W / 2,
      478,
      13,
      "#7394ac",
      "center",
      700,
    )
  }
}

function drawLabScreen(lab, ctx) {
  panel(ctx, 160, 49, 480, 31, 13, "#f6fcffe8", "#cde5f0")
  label(
    ctx,
    "Click a creature to catch it. Then open Fuse.",
    400,
    65,
    13,
    "#53809b",
    "center",
    700,
  )
  ctx.save()
  ctx.strokeStyle = "#f4feff9c"
  ctx.lineWidth = 2
  ctx.setLineDash([4, 8])
  roundRect(ctx, 27, 112, 746, 286, 24)
  ctx.stroke()
  ctx.restore()
  drawAtom(ctx, 400, 250, 80, "#f6fdff58")
  lab.spawns.forEach((s) => {
    const age = lab.clock - s.born
    const pop = lab.reducedMotion
      ? 1
      : progress(age * 1000, 0, MOTION.dexPop, ease.pop)
    const fade = age > SPAWN_LIFE - 1 ? Math.max(0, SPAWN_LIFE - age) : 1
    const hovered = Math.hypot(lab.mouse[0] - s.x, lab.mouse[1] - s.y) < 40
    withTransform(
      ctx,
      s.x,
      s.y,
      {
        scale: pop,
        alpha: fade,
        glow: hovered ? "#fff9bb" : null,
        glowSize: 16,
      },
      (c) => {
        circle(c, 0, 5, 38, "#5082a225")
        drawCreature(c, s.id, 0, 0, 36)
        const item = BY_ID[s.id]
        panel(c, -42, 37, 84, 19, 9, "#fffcf1ef", "#c5d7e2")
        label(c, item.name, 0, 47, 10, "#486779", "center", 800)
      },
    )
  })
  label(
    ctx,
    `SAMPLE TRAY  ·  ${lab.inventory.length} / 8`,
    14,
    412,
    9,
    "#537e98",
    "left",
    900,
  )
  label(
    ctx,
    "10 elements to meet  ·  Tap to catch",
    786,
    412,
    9,
    "#7297ab",
    "right",
    600,
  )
  drawTray(lab, ctx, false)
}

function drawCauldron(ctx, lab) {
  ctx.save()
  ctx.shadowColor = "#29667c55"
  ctx.shadowBlur = 15
  ctx.shadowOffsetY = 8
  panel(ctx, 137, 137, 526, 236, 80, "#174d60", "#09384c", 5)
  ctx.shadowBlur = 0
  ctx.shadowOffsetY = 0
  const body = ctx.createLinearGradient(170, 190, 630, 350)
  body.addColorStop(0, "#2c788a")
  body.addColorStop(0.5, "#1c596b")
  body.addColorStop(1, "#123e51")
  panel(ctx, 148, 143, 504, 216, 73, body, "#478794", 2)
  ctx.strokeStyle = "#d8b86b"
  ctx.lineWidth = 10
  for (const x of [135, 665]) {
    ctx.beginPath()
    ctx.ellipse(x, 240, 22, 41, 0, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.lineWidth = 2
  ctx.strokeStyle = "#fff1b4"
  for (const x of [135, 665]) {
    ctx.beginPath()
    ctx.ellipse(x, 237, 21, 40, 0, Math.PI, Math.PI * 2)
    ctx.stroke()
  }
  ctx.fillStyle = "#205e6e"
  ctx.beginPath()
  ctx.ellipse(400, 130, 267, 34, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.lineWidth = 8
  ctx.strokeStyle = "#d5b568"
  ctx.stroke()
  const liquid = ctx.createRadialGradient(400, 116, 5, 400, 128, 253)
  liquid.addColorStop(0, "#d9fff7")
  liquid.addColorStop(0.5, "#70dbe1")
  liquid.addColorStop(1, "#1b91ad")
  ctx.fillStyle = liquid
  ctx.beginPath()
  ctx.ellipse(400, 125, 253, 25, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = "#c1fcff"
  ctx.lineWidth = 2
  ctx.stroke()
  const clock = lab.reducedMotion ? 0 : lab.clock
  for (let i = 0; i < 9; i++) {
    const x = 245 + i * 38,
      y = 112 + Math.sin(clock * 1.3 + i) * 7
    circle(ctx, x, y, 2 + (i % 3), "#c4ffffc9")
  }
  panel(ctx, 179, 350, 442, 50, 22, "#19495e", "#d0ac57", 4)
  for (const x of [201, 599]) {
    circle(ctx, x, 376, 9, "#a7e8ed")
    circle(ctx, x, 375, 5, "#4fc9e5")
  }
  ctx.restore()
}

function drawFuseScreen(lab, ctx) {
  const f = lab.fusion,
    now = lab.now
  const image = getImage(FUSION_ART)
  if (image) {
    // Preserve the supplied cauldron and scenery; the shared HUD replaces its banner.
    ctx.drawImage(image, 0, 0, W, H)
  } else {
    // Loading or missing artwork never prevents selecting cards or fusing.
    drawBackground(ctx, "fuse")
    ctx.save()
    ctx.translate(400, 100)
    ctx.scale(0.65, 0.85)
    ctx.translate(-400, -100)
    drawCauldron(ctx, lab)
    ctx.restore()
    ;[SLOT_A, SLOT_B].forEach(([x, y], index) => {
      panel(ctx, x - 44, y - 42, 88, 84, 12, "#154754df", "#8ec1cd", 2)
      circle(ctx, x, y - 8, 23, "#245c69")
      label(ctx, "+", x, y - 8, 30, "#d5f3f0", "center", 800)
      label(
        ctx,
        index === 0 ? "FIRST ELEMENT" : "SECOND ELEMENT",
        x,
        y + 28,
        8,
        "#e1f7f7",
        "center",
        900,
      )
    })
    label(ctx, "→", 400, 263, 30, "#def9fa", "center", 900)
    button(
      ctx,
      ...FUSE_RECT,
      "FUSE",
      lab.selected.length === 2 && !f ? "gold" : "disabled",
      lab.mouse,
      29,
    )
  }

  // Clear the illustration's baked banner so the common header stays readable.
  ctx.fillStyle = "#e1f5ff"
  ctx.fillRect(0, 0, W, 92)
  panel(ctx, 160, 49, 480, 31, 13, "#f6fcffe8", "#cde5f0")
  label(
    ctx,
    "Select two samples, then press FUSE.",
    400,
    65,
    13,
    "#53809b",
    "center",
    700,
  )

  const heat =
    f?.phase === "cook"
      ? 1
      : f?.phase === "noReaction"
        ? 0.05
        : f?.phase === "merge"
          ? 0.7
          : lab.selected.length === 2
            ? 0.4
            : 0.15
  drawCauldronCooking(ctx, now, {
    intensity: heat,
    reducedMotion: lab.reducedMotion,
  })
  if (f?.phase === "noReaction")
    drawFusionOutcome(ctx, now, f.start, "failure", {
      reducedMotion: lab.reducedMotion,
    })
  else if (f && ["reveal", "banner"].includes(f.phase))
    drawFusionOutcome(
      ctx,
      now,
      f.start - (f.phase === "banner" ? MOTION.reveal : 0),
      "success",
      { reducedMotion: lab.reducedMotion },
    )

  if (image && (lab.selected.length < 2 || f)) {
    panel(ctx, ...FUSE_RECT, 13, "#c3d1d746")
  } else if (image && inside(lab.mouse, ...FUSE_RECT)) {
    ctx.save()
    roundRect(ctx, ...FUSE_RECT, 13)
    ctx.strokeStyle = "#fff2a9"
    ctx.lineWidth = 2
    ctx.shadowColor = "#ffe87f"
    ctx.shadowBlur = 14
    ctx.stroke()
    ctx.restore()
  }
  if (f?.phase === "cook") {
    panel(ctx, 305, 357, 190, 26, 12, "#104d60f2", "#a5f9ee", 1)
    const dots = lab.reducedMotion ? "" : ".".repeat(Math.floor(now / 280) % 4)
    label(
      ctx,
      `Cooking your compound${dots}`,
      400,
      370,
      11,
      "#e0fffa",
      "center",
      800,
    )
  }
  if (f?.phase === "noReaction") {
    panel(ctx, 263, 342, 274, 41, 12, "#fff2d9f5", "#e4ac61", 2)
    label(ctx, "NO REACTION", 400, 355, 13, "#976129", "center", 900)
    label(
      ctx,
      "Both samples are safe. Try another pair.",
      400,
      372,
      10,
      "#906d46",
      "center",
      700,
    )
  }

  // Cards enter the two slots shown in the supplied illustration.
  if (!f || f.phase === "merge" || f.phase === "noReaction") {
    lab.selected.forEach((uid, k) => {
      const i = lab.inventory.findIndex((it) => it.uid === uid)
      if (i < 0) return
      const pose = fusionIngredientPose(lab, uid, k)
      if (!pose) return
      const { x, y, scale } = pose
      const glow =
        f?.phase === "merge"
          ? "#ffffff"
          : f?.phase === "noReaction"
            ? "#ffcb83"
            : "#a8ffff"
      withTransform(ctx, x, y, { scale, glow, glowSize: 15 }, (c) =>
        card(c, lab.inventory[i].id, 150, 200, lab),
      )
    })
  }
  if (f && (f.phase === "reveal" || f.phase === "banner")) {
    const { scaleX, showFront } =
      f.phase === "reveal" && !lab.reducedMotion
        ? flip(now, f.start, MOTION.reveal)
        : { scaleX: 1, showFront: true }
    withTransform(
      ctx,
      CENTRE[0],
      CENTRE[1],
      { scaleX, glow: "#fff1a1", glowSize: 40 },
      (c) => card(c, f.result, 180, 240, lab, { back: !showFront }),
    )
    if (f.phase === "banner") {
      const scale = lab.reducedMotion
        ? 1
        : progress(now, f.start, MOTION.dexPop, ease.pop)
      withTransform(ctx, CENTRE[0], 360, { scale }, (c) =>
        banner(
          c,
          f.isNew
            ? `NEW! ${BY_ID[f.result].name}  ·  Dex +1`
            : `Hello again, ${BY_ID[f.result].name}!`,
          0,
          0,
          "#c2f3cf",
        ),
      )
    }
  }

  // Cover the fantasy-card row with the real, playable eight-sample inventory.
  panel(ctx, 0, 386, W, 214, 0, "#e9f7fc")
  ctx.fillStyle = "#fff"
  ctx.fillRect(0, 386, W, 2)
  label(
    ctx,
    `YOUR SAMPLES  ·  ${lab.inventory.length} / 8`,
    16,
    403,
    10,
    "#5a7e98",
    "left",
    900,
  )
  if (lab.inventory.length)
    button(
      ctx,
      ...RELEASE_RECT,
      "Release selected",
      lab.selected.length && !f ? "soft" : "disabled",
      lab.mouse,
      11,
    )
  else
    label(
      ctx,
      "Catch creatures in the Lab to fill your tray.",
      771,
      403,
      10,
      "#8ca0b4",
      "right",
      600,
    )
  drawTray(lab, ctx, !f)
}

function drawDexScreen(lab, ctx) {
  const count = Object.keys(lab.dex).length
  label(
    ctx,
    `YOUR CREATURE DEX  ·  ${count} OF 20 DISCOVERED`,
    400,
    64,
    14,
    PURPLE,
    "center",
    900,
  )
  panel(ctx, 74, 108, 654, 110, 18, "#ffffff75", "#cde2ee")
  panel(ctx, 74, 298, 654, 110, 18, "#ffffff75", "#cde2ee")
  label(ctx, "THE ELEMENT CREW", 400, 96, 12, "#587a99", "center", 900)
  label(ctx, "YOUR FUSION DISCOVERIES", 400, 286, 12, "#587a99", "center", 900)
  ALL.forEach((item, n) => {
    const cx = 120 + (n % 10) * 62,
      cy = n >= 10 ? 340 : 150
    const found = Boolean(lab.dex[item.id]),
      isNew = lab.dexNew.includes(item.id)
    const scale =
      isNew && !lab.reducedMotion
        ? progress(lab.now, lab.dexOpenedAt, MOTION.dexPop, ease.pop)
        : 1
    const hover = found && inside(lab.mouse, cx - 28, cy - 37.5, 56, 75)
    withTransform(
      ctx,
      cx,
      cy,
      { scale, glow: hover ? "#ffe6a3" : null, glowSize: 15 },
      (c) => card(c, item.id, 56, 75, lab, { back: !found }),
    )
    label(
      ctx,
      found ? (item.symbol ?? pretty(item.formula)) : "?",
      cx,
      cy + 52,
      10,
      found ? "#4d6f8c" : "#94a9b9",
      "center",
      800,
    )
  })
  const elements = ALL.slice(0, 10).filter((item) => lab.dex[item.id]).length
  const compounds = count - elements
  label(
    ctx,
    `${elements} / 10 elements caught`,
    400,
    235,
    10,
    "#7f9eb2",
    "center",
    600,
  )
  label(
    ctx,
    `${compounds} / 10 compounds discovered`,
    400,
    425,
    10,
    "#7f9eb2",
    "center",
    600,
  )
  panel(ctx, 145, 459, 510, 48, 16, "#f9fcffcc", "#d3e3ec")
  label(
    ctx,
    "Tap a discovered card to read its fact and see it up close.",
    400,
    482,
    13,
    "#6c7e9b",
    "center",
    700,
  )
}

function drawPopup(lab, ctx) {
  const p = lab.popup,
    item = BY_ID[p.id],
    quiz = QUIZ[p.id],
    answered = p.answered !== null
  overlay(ctx)
  panel(ctx, 34, 81, 312, 456, 24, "#dff0ff", "#93bbdd", 2)
  label(
    ctx,
    "A NEW FRIEND FOR YOUR COLLECTION",
    190,
    100,
    9,
    "#5e83a4",
    "center",
    900,
  )
  withTransform(ctx, 190, 300, { glow: "#d8efff", glowSize: 16 }, (c) =>
    card(c, p.id, 270, 360, lab),
  )
  label(
    ctx,
    "✓  Unlocked in your Creature Dex",
    190,
    513,
    11,
    "#5b8b72",
    "center",
    800,
  )
  panel(ctx, 362, 38, 421, 535, 22, "#fffdf6", "#e7dcef", 2)
  fitLabel(ctx, item.name, 380, 70, 380, 26, "#4c337b", "left", 900)
  label(ctx, pretty(item.formula), 380, 98, 17, "#a583b6", "left", 800)
  panel(ctx, 378, 122, 386, 104, 14, "#eff7fc", "#d2e5ef")
  label(ctx, "DID YOU KNOW?", 391, 138, 10, "#6892ac", "left", 900)
  ctx.fillStyle = "#4d6d8b"
  ctx.font = `15px ${FONT}`
  ctx.textAlign = "left"
  ctx.textBaseline = "top"
  wrapText(ctx, item.fact, 391, 154, 358, 19)
  if (p.id === "hydrochloric-acid")
    label(
      ctx,
      "Dilute concentration; hydrochloric acid is a strong acid.",
      380,
      236,
      10,
      "#9e84b1",
      "left",
      600,
    )
  else if (p.id === "rust")
    label(
      ctx,
      "Rust contains hydrated iron oxides; moisture is needed.",
      380,
      236,
      10,
      "#9e84b1",
      "left",
      600,
    )
  label(ctx, "A QUICK BRAIN BOOST", 380, 254, 9, "#a489b7", "left", 900)
  ctx.textBaseline = "top"
  ctx.textAlign = "left"
  ctx.font = `bold 17px ${FONT}`
  ctx.fillStyle = "#504264"
  wrapText(ctx, quiz.q, 380, 272, 380, 21)
  quiz.choices.forEach((choice, i) => {
    const correct = answered && i === quiz.answer,
      wrong = answered && p.answered === i && !correct
    const fill = correct ? "#e4f5df" : wrong ? "#fde7e5" : "#f4effa"
    const line = correct ? "#8cba77" : wrong ? "#da9c98" : "#d8c9e6"
    const color = correct ? "#4e793b" : wrong ? "#aa5f58" : "#70577f"
    panel(ctx, 380, 330 + i * 58, 380, 48, 11, fill, line, 1.5)
    panel(
      ctx,
      392,
      341 + i * 58,
      25,
      25,
      7,
      correct ? "#baddad" : wrong ? "#efc6c1" : "#e8ddf2",
    )
    label(ctx, "ABC"[i], 404.5, 354 + i * 58, 12, color, "center", 900)
    fitLabel(
      ctx,
      choice,
      428,
      354 + i * 58,
      answered ? 298 : 318,
      14,
      color,
      "left",
      600,
    )
    if (correct || wrong)
      label(
        ctx,
        correct ? "✓" : "×",
        742,
        354 + i * 58,
        19,
        color,
        "center",
        900,
      )
  })
  if (answered) {
    const right = p.answered === quiz.answer
    fitLabel(
      ctx,
      right
        ? `Correct! Streak ${lab.streak}  ·  ${quiz.choices[quiz.answer]}`
        : `Not quite — ${quiz.choices[quiz.answer]}. Still unlocked!`,
      380,
      506,
      380,
      12,
      right ? "#668e4e" : "#b17b50",
      "left",
      800,
    )
    button(ctx, 480, 520, 180, 44, "Continue  →", "gold", lab.mouse, 15)
  } else
    label(
      ctx,
      "Choose an answer. Your creature is already yours!",
      570,
      529,
      10,
      "#a28eaf",
      "center",
      600,
    )
}

function drawDetail(lab, ctx) {
  const item = BY_ID[lab.detailId]
  if (!item) return
  overlay(ctx)
  panel(ctx, 30, 35, 740, 538, 27, "#fdfbf5", "#d5c2e6", 3)
  withTransform(ctx, 215, 295, { glow: "#aac9df5c", glowSize: 20 }, (c) =>
    card(c, item.id, 320, 427, lab),
  )
  label(ctx, "CARD CLOSE-UP", 410, 77, 10, "#a486b4", "left", 900)
  fitLabel(ctx, item.name, 410, 112, 334, 27, "#4c337b", "left", 900)
  label(
    ctx,
    item.symbol
      ? `${item.symbol}  ·  Element ${item.number}`
      : pretty(item.formula),
    410,
    145,
    20,
    "#9675b0",
    "left",
    800,
  )
  const rarity = RARITY[item.rarity]
  panel(ctx, 410, 173, 145, 27, 9, "#f2eff7", "#e4d9ed")
  label(
    ctx,
    `${"★".repeat(rarity.stars)}  ${item.rarity.toUpperCase()}`,
    482,
    187,
    10,
    "#998350",
    "center",
    900,
  )
  label(ctx, "DID YOU KNOW?", 410, 230, 11, "#6892ac", "left", 900)
  ctx.fillStyle = "#617a91"
  ctx.font = `17px ${FONT}`
  ctx.textAlign = "left"
  ctx.textBaseline = "top"
  const bottom = wrapText(ctx, item.fact, 410, 252, 326, 24)
  const science =
    item.id === "hydrochloric-acid"
      ? "Hydrochloric acid is a strong acid, even when dilute."
      : item.id === "rust"
        ? "Rust is hydrated iron oxide. Oxygen and water are both needed."
        : null
  if (science) {
    ctx.font = `11px ${FONT}`
    ctx.fillStyle = "#a18aa9"
    wrapText(ctx, science, 410, bottom + 12, 326, 15)
  }
  label(
    ctx,
    item.madeFrom ? "MADE FROM" : "FOUND IN",
    410,
    387,
    10,
    "#a28ab3",
    "left",
    900,
  )
  ctx.font = `bold 14px ${FONT}`
  ctx.fillStyle = "#79668d"
  ctx.textAlign = "left"
  ctx.textBaseline = "top"
  wrapText(
    ctx,
    item.madeFrom
      ? item.madeFrom.map((id) => BY_ID[id].name).join(" + ")
      : item.foundIn,
    410,
    405,
    326,
    20,
  )
  label(
    ctx,
    "Card moves, weakness, and stability are game flavour.",
    410,
    469,
    10,
    "#ae9db7",
    "left",
    500,
  )
  label(
    ctx,
    lab.dex[item.id] ? "✓  Collected" : "Fusion in progress",
    410,
    497,
    12,
    "#77975d",
    "left",
    900,
  )
  button(ctx, 650, 520, 100, 44, "Close", "soft", lab.mouse, 14)
}

function drawCompletion(lab, ctx) {
  overlay(ctx)
  panel(ctx, 84, 63, 632, 476, 30, "#fffdf5", "#d6bfe9", 3)
  label(ctx, "COLLECTION COMPLETE", 400, 100, 12, "#ad87bd", "center", 900)
  label(ctx, "20 / 20", 400, 147, 40, "#7547aa", "center", 900)
  label(
    ctx,
    "Little scientist. Big discoveries.",
    400,
    190,
    26,
    "#4e337b",
    "center",
    900,
  )
  label(
    ctx,
    "Ten elements. Ten compounds. Every creature is yours.",
    400,
    222,
    13,
    "#9e8bad",
    "center",
    600,
  )
  COMPLETION_CARDS.forEach((id, i) =>
    withTransform(
      ctx,
      150 + i * 100,
      316,
      { rotate: lab.reducedMotion ? 0 : Math.sin(i) * 0.04 },
      (c) => card(c, id, 83, 111, lab),
    ),
  )
  panel(ctx, 201, 396, 398, 54, 15, "#f5eefb", "#e6daee")
  label(ctx, "LAB POINTS", 300, 411, 8, "#a78db9", "center", 900)
  label(ctx, String(lab.score), 300, 431, 22, "#77559a", "center", 900)
  label(ctx, "BEST STREAK", 500, 411, 8, "#a78db9", "center", 900)
  label(ctx, String(lab.bestStreak), 500, 431, 22, "#77559a", "center", 900)
  button(ctx, 220, 470, 180, 44, "Play again", "gold", lab.mouse, 15)
  button(ctx, 420, 470, 180, 44, "View my Dex", "soft", lab.mouse, 15)
}

function card(ctx, id, w, h, lab, options = {}) {
  drawCard(ctx, id, w, h, {
    now: lab.now,
    reducedMotion: lab.reducedMotion,
    ...options,
  })
}

function banner(ctx, text, x, y, color) {
  ctx.save()
  ctx.font = `bold 15px ${FONT}`
  const width = Math.min(750, ctx.measureText(text).width + 38)
  ctx.shadowBlur = 12
  ctx.shadowColor = "#365e6e33"
  panel(ctx, x - width / 2, y - 20, width, 40, 16, color, "#ffffffe0", 2)
  ctx.shadowBlur = 0
  fitLabel(ctx, text, x, y, width - 28, 15, "#6a603a", "center", 800)
  ctx.restore()
}

function overlay(ctx) {
  ctx.fillStyle = "#163451d9"
  ctx.fillRect(0, 0, W, H)
}

function panel(ctx, x, y, w, h, radius, fill, stroke = null, line = 1) {
  roundRect(ctx, x, y, w, h, radius)
  ctx.fillStyle = fill
  ctx.fill()
  if (stroke) {
    ctx.strokeStyle = stroke
    ctx.lineWidth = line
    ctx.stroke()
  }
}

function label(
  ctx,
  text,
  x,
  y,
  size = 14,
  color = INK,
  align = "center",
  weight = 600,
) {
  ctx.fillStyle = color
  ctx.font = `${weight} ${size}px ${FONT}`
  ctx.textAlign = align
  ctx.textBaseline = "middle"
  ctx.fillText(text, x, y)
}

function fitLabel(ctx, text, x, y, width, size, color, align, weight) {
  let fontSize = size
  ctx.font = `${weight} ${fontSize}px ${FONT}`
  while (ctx.measureText(text).width > width && fontSize > 9) {
    fontSize -= 0.5
    ctx.font = `${weight} ${fontSize}px ${FONT}`
  }
  label(ctx, text, x, y, fontSize, color, align, weight)
}

function circle(ctx, x, y, radius, fill) {
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.fillStyle = fill
  ctx.fill()
}

function inside(mouse, x, y, w, h) {
  return (
    mouse[0] >= x && mouse[0] <= x + w && mouse[1] >= y && mouse[1] <= y + h
  )
}

function button(ctx, x, y, w, h, text, style, mouse, size = 16) {
  const hovered = inside(mouse, x, y, w, h),
    disabled = style === "disabled"
  const gold = style === "gold"
  const fill = disabled
    ? "#d1d9df"
    : gold
      ? "#ffcf4d"
      : hovered
        ? "#ffffff"
        : "#f8f5ff"
  const stroke = disabled ? "#b0c2ce" : gold ? "#e6ac29" : "#c1b1d2"
  panel(
    ctx,
    x,
    y + 3,
    w,
    h,
    11,
    disabled ? "#a9bbc7" : gold ? "#b99032" : "#b1a4c7",
  )
  panel(ctx, x, y, w, h, 11, fill, stroke, 2)
  if (gold) {
    ctx.save()
    roundRect(ctx, x + 3, y + 3, w - 6, h - 6, 8)
    ctx.strokeStyle = "#ffef9a"
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.restore()
  }
  label(
    ctx,
    text,
    x + w / 2,
    y + h / 2,
    size,
    disabled ? "#8c9da9" : gold ? "#74521f" : "#7c6594",
    "center",
    900,
  )
}

function bottle(ctx, x, bottom, w, height, color) {
  ctx.save()
  ctx.globalAlpha = 0.58
  panel(
    ctx,
    x + w * 0.3,
    bottom - height - 8,
    w * 0.4,
    15,
    3,
    "#f4ffffc9",
    "#8eafc0",
  )
  panel(ctx, x, bottom - height + 5, w, height - 5, 6, "#f3feff8f", "#a6c5d2")
  panel(ctx, x + 3, bottom - height * 0.45, w - 6, height * 0.45 - 3, 3, color)
  ctx.restore()
}

function drawBook(ctx, x, y, color, title) {
  panel(ctx, x, y, 92, 16, 3, color, "#6a9caa")
  panel(ctx, x + 4, y + 4, 83, 8, 1, "#f3f1df")
  label(ctx, title, x + 45, y + 8, 6, "#779191", "center", 700)
}

function drawPlant(ctx, x, y) {
  panel(ctx, x - 13, y, 26, 22, 6, "#f1f0dc", "#a7beb8")
  ctx.strokeStyle = "#84ab7b"
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x, y - 36)
  ctx.stroke()
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? "#88b281" : "#a4c99b"
    ctx.beginPath()
    ctx.ellipse(
      x + (i % 2 ? 9 : -9),
      y - 15 - i * 6,
      13,
      6,
      i % 2 ? -0.6 : 0.6,
      0,
      Math.PI * 2,
    )
    ctx.fill()
  }
}

function drawAtom(ctx, x, y, radius, color) {
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = 3
  for (const angle of [0, Math.PI / 3, (Math.PI * 2) / 3]) {
    ctx.beginPath()
    ctx.ellipse(x, y, radius, radius * 0.32, angle, 0, Math.PI * 2)
    ctx.stroke()
  }
  circle(ctx, x, y, 7, color)
  ctx.restore()
}
