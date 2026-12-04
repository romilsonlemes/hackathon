// Tiny, framework-agnostic animation helpers for canvas cards.
// Times are in milliseconds. No dependencies.

import {
  CAULDRON_LIQUID,
  SLOT_A,
  SLOT_B,
  TRAY_CARD_WIDTH,
  TRAY_Y,
  trayX,
} from "./layout.js"

export const ease = {
  linear: (t) => t,
  in: (t) => t * t * t, // ease-in (cubic)
  out: (t) => 1 - (1 - t) ** 3, // ease-out (cubic)
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  // pop: 0 -> 1.2 -> 1 (overshoot)
  pop: (t) => (t < 0.6 ? (t / 0.6) * 1.2 : 1.2 - ((t - 0.6) / 0.4) * 0.2),
}

const clamp01 = (t) => Math.max(0, Math.min(1, t))
export const lerp = (a, b, t) => a + (b - a) * t

// Progress 0..1 of a tween that started at `start` and lasts `duration` ms.
export function progress(now, start, duration, easing = ease.linear) {
  if (duration <= 0) return easing(now >= start ? 1 : 0)
  return easing(clamp01((now - start) / duration))
}

// Tween one number: tween(now, start, 300, 0, 100, ease.out)
export function tween(now, start, duration, from, to, easing = ease.linear) {
  return lerp(from, to, progress(now, start, duration, easing))
}

// Card motion spec (ms) - single source of truth for durations.
export const MOTION = {
  slide: 300, // inventory -> fusion slot, ease-out
  merge: 400, // ingredients shrink into the liquid before cooking
  cook: 1200, // stronger bubbling after the ingredients enter the cauldron
  shake: 150, // screen shake during merge
  flash: 120, // white fade
  reveal: 500, // card flip scaleX 1 -> 0 -> 1
  banner: 900, // keep the discovery banner visible before the quiz
  noReaction: 1000, // fizzle, wobble, then return both ingredients
  dexPop: 350, // scale 0 -> 1.2 -> 1
  holo: 2000, // rare-card shine loop
}

// Shared by drawing and hit testing, so even a moving card is clickable.
export function fusionIngredientPose(lab, uid, slotIndex) {
  const index = lab.inventory.findIndex((item) => item.uid === uid)
  const f = lab.fusion
  if (index < 0 || (f && !["merge", "noReaction"].includes(f.phase)))
    return null
  const [sx, sy] = slotIndex === 0 ? SLOT_A : SLOT_B
  if (lab.reducedMotion) return { x: sx, y: sy, scale: 0.32 }
  const start = lab.slideStart[uid] ?? 0
  let x = tween(lab.now, start, MOTION.slide, trayX(index), sx, ease.out)
  let y = tween(lab.now, start, MOTION.slide, TRAY_Y, sy, ease.out)
  let scale = tween(
    lab.now,
    start,
    MOTION.slide,
    TRAY_CARD_WIDTH / 150,
    0.32,
    ease.out,
  )
  if (f?.phase === "merge") {
    x = tween(lab.now, f.start, MOTION.merge, sx, CAULDRON_LIQUID[0], ease.in)
    y = tween(lab.now, f.start, MOTION.merge, sy, CAULDRON_LIQUID[1], ease.in)
    scale = tween(lab.now, f.start, MOTION.merge, 0.32, 0.08, ease.in)
  } else if (f?.phase === "noReaction") {
    const returning = progress(
      lab.now,
      f.start + MOTION.noReaction * 0.6,
      MOTION.noReaction * 0.4,
      ease.out,
    )
    x =
      lerp(sx, trayX(index), returning) +
      shakeX(lab.now, f.start, MOTION.noReaction * 0.6, 8)
    y = lerp(sy, TRAY_Y, returning)
    scale = lerp(0.32, TRAY_CARD_WIDTH / 150, returning)
  }
  return { x, y, scale }
}

export function fusionShakeX(lab) {
  if (lab.reducedMotion || lab.detailId || !lab.fusion) return 0
  const { phase, start } = lab.fusion
  if (phase === "noReaction")
    return shakeX(lab.now, start, MOTION.noReaction * 0.6, 4)
  if (phase === "merge" && lab.now - start > MOTION.merge - MOTION.shake)
    return shakeX(lab.now, start + MOTION.merge - MOTION.shake, MOTION.shake, 6)
  return 0
}

// Success and failure have visibly different shapes as well as colors.
export function drawFusionOutcome(ctx, now, start, outcome, opts = {}) {
  if (opts.reducedMotion) return
  const success = outcome === "success"
  const duration = success ? MOTION.reveal + MOTION.banner : MOTION.noReaction
  const t = progress(now, start, duration)
  if (t >= 1) return
  ctx.save()
  ctx.beginPath()
  ctx.rect(130, 92, 540, 294)
  ctx.clip()
  if (success) {
    const spread = ease.out(t)
    for (let i = 0; i < 26; i++) {
      const angle = i * 2.39996
      const radius = 32 + spread * (105 + (i % 5) * 19)
      const x = 400 + Math.cos(angle) * radius
      const y = 215 + Math.sin(angle) * radius * 0.7 + t * t * 35
      const size = (3 + (i % 3) * 1.6) * (1 - t * 0.5)
      ctx.globalAlpha = Math.min(1, (1 - t) * 2.4)
      ctx.fillStyle = ["#ffe783", "#c8fff1", "#ffffff", "#a8f4ff"][i % 4]
      ctx.shadowColor = ctx.fillStyle
      ctx.shadowBlur = 7
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(angle + t * 2)
      ctx.beginPath()
      for (let point = 0; point < 8; point++) {
        const a = (point * Math.PI) / 4
        const r = point % 2 ? size * 0.3 : size
        if (point === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r)
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r)
      }
      ctx.closePath()
      ctx.fill()
      ctx.restore()
    }
  } else {
    for (let i = 0; i < 8; i++) {
      const age = clamp01((t - i * 0.035) / 0.65)
      const radius = 5 + age * (12 + (i % 3) * 3)
      const x = 400 + Math.sin(i * 2.4) * (13 + age * 48)
      const y = 139 - age * (26 + (i % 3) * 8)
      ctx.globalAlpha = Math.sin(age * Math.PI) * 0.7
      const puff = ctx.createRadialGradient(x, y, 0, x, y, radius)
      puff.addColorStop(0, "#fff0c6")
      puff.addColorStop(0.6, "#d9ba98")
      puff.addColorStop(1, "#c9a68600")
      ctx.fillStyle = puff
      ctx.beginPath()
      ctx.arc(x, y, radius, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = Math.sin(t * Math.PI)
    ctx.strokeStyle = "#ffd486"
    ctx.lineWidth = 2.5
    ctx.lineCap = "round"
    for (let i = 0; i < 5; i++) {
      const angle = Math.PI + (i / 4) * Math.PI
      const radius = 30 + t * 62
      const x = 400 + Math.cos(angle) * radius
      const y = 143 + Math.sin(angle) * radius * 0.45
      ctx.beginPath()
      ctx.moveTo(x - 3, y - 3)
      ctx.lineTo(x + 3, y + 3)
      ctx.moveTo(x + 3, y - 3)
      ctx.lineTo(x - 3, y + 3)
      ctx.stroke()
    }
  }
  ctx.restore()
}

// A living liquid surface, drawn over the original cauldron artwork.
// This is a pure render effect: no particles or timers are stored in game state.
export function drawCauldronCooking(ctx, now, opts = {}) {
  const heat = clamp01(opts.intensity ?? 0.2)
  const time = opts.reducedMotion ? 0 : now / 1000
  const cx = 400,
    cy = 136,
    rx = 113,
    ry = 22
  ctx.save()
  // Keep steam below the title bar and away from the ingredient slots.
  ctx.beginPath()
  ctx.rect(259, 92, 282, 88)
  ctx.clip()
  ctx.globalCompositeOperation = "screen"

  const pulse = 0.72 + Math.sin(time * (2 + heat * 3)) * 0.15
  const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 123)
  glow.addColorStop(0, `rgba(174,255,247,${(0.13 + heat * 0.17) * pulse})`)
  glow.addColorStop(0.5, `rgba(25,222,255,${0.08 + heat * 0.12})`)
  glow.addColorStop(1, "rgba(0,170,255,0)")
  ctx.fillStyle = glow
  ctx.fillRect(265, 94, 270, 85)
  if (opts.reducedMotion) {
    ctx.restore()
    return
  }

  // Ripples and moving wave bands stay inside the oval surface.
  ctx.save()
  ctx.beginPath()
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
  ctx.clip()
  for (let i = 0; i < 5; i++) {
    const age = (time * (0.32 + heat * 0.48) + i / 5) % 1
    ctx.strokeStyle = `rgba(193,255,249,${(1 - age) * (0.35 + heat * 0.4)})`
    ctx.lineWidth = 1.2 + heat
    ctx.beginPath()
    ctx.ellipse(
      cx + Math.sin(time * 1.5 + i) * 9,
      cy + Math.cos(i) * 3,
      12 + age * 117,
      2 + age * 21,
      0,
      0,
      Math.PI * 2,
    )
    ctx.stroke()
  }
  for (let band = 0; band < 3; band++) {
    ctx.beginPath()
    for (let x = -rx; x <= rx; x += 6) {
      const y =
        cy -
        8 +
        band * 7 +
        Math.sin(x * 0.045 + time * (2 + heat * 4) + band) * (2 + heat * 2)
      if (x === -rx) ctx.moveTo(cx + x, y)
      else ctx.lineTo(cx + x, y)
    }
    ctx.strokeStyle = `rgba(114,246,255,${0.19 + heat * 0.3})`
    ctx.lineWidth = 1.6
    ctx.stroke()
  }
  ctx.restore()

  // Several staggered lifetimes avoid a synchronized on/off loop.
  const bubbles = 10 + Math.round(heat * 12)
  for (let i = 0; i < bubbles; i++) {
    const age = (time * (0.34 + heat * 0.55) + i * 0.381966) % 1
    const rise = 21 + (i % 5) * 4 + heat * 12
    const x =
      cx + Math.sin(i * 2.39996) * 86 + Math.sin(time * 2 + i) * (2 + heat * 3)
    const y = cy + 4 + Math.cos(i * 1.7) * 8 - age * rise
    const radius = (1.6 + (i % 4) * 0.7 + heat * 1.3) * (0.7 + age * 0.5)
    const opacity = Math.sin(age * Math.PI) * (0.62 + heat * 0.3)
    ctx.globalAlpha = opacity
    ctx.fillStyle = "rgba(51,218,255,0.22)"
    ctx.strokeStyle = "#b5fffa"
    ctx.lineWidth = 1.1
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = "#ffffff"
    ctx.beginPath()
    ctx.arc(
      x - radius * 0.3,
      y - radius * 0.35,
      Math.max(0.6, radius * 0.19),
      0,
      Math.PI * 2,
    )
    ctx.fill()
  }
  ctx.globalAlpha = 1

  // Thin, curling steam trails rise and fade over the glowing brew.
  for (let i = 0; i < 4; i++) {
    const x = cx - 69 + i * 46
    const wave = time * (1.2 + heat * 1.5) + i * 1.8
    const height = 30 + heat * 13
    const steam = ctx.createLinearGradient(0, cy, 0, cy - height)
    steam.addColorStop(0, "rgba(193,255,248,0)")
    steam.addColorStop(0.25, `rgba(211,255,251,${0.24 + heat * 0.22})`)
    steam.addColorStop(0.8, "rgba(180,249,255,0.2)")
    steam.addColorStop(1, "rgba(180,249,255,0)")
    ctx.strokeStyle = steam
    ctx.lineWidth = 2 + heat * 1.1
    ctx.lineCap = "round"
    ctx.shadowColor = "#b4fff5"
    ctx.shadowBlur = 6
    ctx.beginPath()
    for (let step = 0; step <= 12; step++) {
      const p = step / 12
      const px = x + Math.sin(wave + p * 4) * (4 + p * 7)
      const py = cy - p * height
      if (step === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.stroke()
  }
  ctx.restore()
}

// Horizontal shake offset in px (decays to 0 over `duration`).
export function shakeX(now, start, duration, amplitude = 10) {
  const t = progress(now, start, duration)
  if (t >= 1) return 0
  return Math.sin(t * Math.PI * 8) * amplitude * (1 - t)
}

// Flip: scaleX goes 1 -> 0 (first half, show back) -> 1 (second half, show front).
export function flip(now, start, duration = MOTION.reveal) {
  const t = progress(now, start, duration)
  return { scaleX: Math.abs(Math.cos(t * Math.PI)), showFront: t >= 0.5 }
}

// Draw something with a transform around its centre (cx, cy).
// opts: { scale, scaleX, scaleY, rotate (radians), alpha, glow (colour), glowSize }
export function withTransform(ctx, cx, cy, opts, draw) {
  const { scale = 1, scaleX = 1, scaleY = 1, rotate = 0, alpha = 1 } = opts
  ctx.save()
  ctx.translate(cx, cy)
  if (rotate) ctx.rotate(rotate)
  ctx.scale(scale * scaleX, scale * scaleY)
  ctx.globalAlpha *= alpha
  if (opts.glow) {
    ctx.shadowColor = opts.glow
    ctx.shadowBlur = opts.glowSize ?? 25
  }
  try {
    draw(ctx) // draw centred on (0, 0)
  } finally {
    ctx.restore()
  }
}

// Hover: lift 8px and tilt up to ~6 degrees toward the mouse.
export function hoverPose(mouseX, mouseY, cx, cy, w, h) {
  const over = Math.abs(mouseX - cx) < w / 2 && Math.abs(mouseY - cy) < h / 2
  if (!over) return { lift: 0, rotate: 0, over }
  const dx = (mouseX - cx) / (w / 2) // -1..1
  return { lift: -8, rotate: dx * 0.1, over }
}

// Full-screen white flash; alpha fades 1 -> 0 over MOTION.flash.
export function drawFlash(ctx, now, start, width, height, opts = {}) {
  if (opts.reducedMotion) return
  const a = 1 - progress(now, start, MOTION.flash)
  if (a <= 0) return
  ctx.save()
  ctx.fillStyle = `rgba(255,255,255,${a})`
  ctx.fillRect(0, 0, width, height)
  ctx.restore()
}

// Rare cards: a diagonal shiny band that sweeps across the card every 2 s.
// Call inside a transform centred on the card.
export function drawHoloSweep(ctx, now, w, h) {
  const t = (now % MOTION.holo) / MOTION.holo
  const x = lerp(-w, w, t)
  ctx.save()
  ctx.beginPath()
  if (ctx.roundRect) ctx.roundRect(-w / 2, -h / 2, w, h, w * 0.06)
  else ctx.rect(-w / 2, -h / 2, w, h)
  ctx.clip()
  const g = ctx.createLinearGradient(x - w / 6, -h / 2, x + w / 6, h / 2)
  g.addColorStop(0, "rgba(255,255,255,0)")
  g.addColorStop(0.5, "rgba(255,255,255,0.45)")
  g.addColorStop(1, "rgba(255,255,255,0)")
  ctx.fillStyle = g
  ctx.fillRect(-w / 2, -h / 2, w, h)
  ctx.restore()
}
