// Supplied card artwork with data-driven fallbacks; neither delays the game.
import { drawHoloSweep } from "./anim.js"
import { BY_ID, cardSrc, creatureSrc, pretty, RARITY } from "./data.js"

// ---- image cache with fallback ------------------------------------------
const cache = new Map()

// Returns a loaded Image, or null while loading / if it failed.
export function getImage(src) {
  if (!src || typeof Image === "undefined") return null
  let entry = cache.get(src)
  if (!entry) {
    const img = new Image()
    entry = { img, ok: false }
    img.onload = () => {
      entry.ok = img.naturalWidth > 0 && img.naturalHeight > 0
    }
    img.onerror = () => (entry.ok = false)
    cache.set(src, entry)
    img.src = src
  }
  return entry.ok ? entry.img : null
}

export function preloadAll(ids = []) {
  ids.forEach((id) => {
    if (!BY_ID[id]) return
    getImage(cardSrc(id))
    getImage(creatureSrc(id))
  })
}

// ---- small helpers -----------------------------------------------------
export function roundRect(ctx, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2))
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  for (const line of textLines(ctx, text, maxWidth)) {
    ctx.fillText(line, x, y)
    y += lineHeight
  }
  return y
}

const label = (item) => item.symbol ?? pretty(item.formula)

// Creature: art clipped to a circle, or a coloured circle with the symbol.
export function drawCreature(ctx, id, cx, cy, r) {
  const item = BY_ID[id]
  const img = item ? getImage(creatureSrc(id)) : null
  const dark = ["carbon", "sodium", "rust"].includes(id)
  ctx.save()
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fillStyle = img ? "#ffffff" : (item?.color ?? "#6e7893")
  ctx.fill()
  ctx.lineWidth = 3
  ctx.strokeStyle = RARITY[item?.rarity]?.color ?? "#a8b5d4"
  ctx.stroke()
  if (img) {
    ctx.clip()
    ctx.drawImage(img, cx - r, cy - r, r * 2, r * 2)
  } else {
    ctx.fillStyle = dark ? "#fff" : "#142c45"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    const symbol = item ? label(item) : "?"
    fitFont(ctx, symbol, r * 0.68, r * 1.5)
    ctx.fillText(symbol, cx, cy - r * 0.24)
    for (const side of [-1, 1]) {
      circle(ctx, cx + side * r * 0.25, cy + r * 0.24, r * 0.12, "#122640")
      circle(
        ctx,
        cx + side * r * 0.25 - r * 0.03,
        cy + r * 0.2,
        r * 0.04,
        "#fff",
      )
    }
    ctx.strokeStyle = dark ? "#fff" : "#122640"
    ctx.lineWidth = Math.max(1, r * 0.05)
    ctx.beginPath()
    ctx.arc(cx, cy + r * 0.35, r * 0.13, 0.1, Math.PI - 0.1)
    ctx.stroke()
  }
  ctx.restore()
}

// Card centred on (0, 0) - call inside withTransform() for tilt/flip/glow.
// w x h should be 3:4. opts: { now, useImage, back, reducedMotion }
export function drawCard(ctx, id, w, h, opts = {}) {
  const item = BY_ID[id]
  const x = -w / 2
  const y = -h / 2
  const { now = 0, useImage = true, back = false, reducedMotion = false } = opts
  ctx.save()

  // Back of the card (shown during the first half of a flip)
  if (back || !item) {
    roundRect(ctx, x, y, w, h, w * 0.06)
    ctx.fillStyle = "#1d3557"
    ctx.fill()
    ctx.fillStyle = "#f1faee"
    ctx.font = `bold ${Math.round(w / 6)}px sans-serif`
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText("?", 0, 0)
    ctx.restore()
    return
  }

  // Option A: the AI card image as the whole card
  const img = useImage ? getImage(cardSrc(id)) : null
  if (img) {
    ctx.save()
    roundRect(ctx, x, y, w, h, w * 0.06)
    ctx.clip()
    ctx.drawImage(img, x, y, w, h)
    ctx.restore()
  } else {
    ctx.save()
    ctx.scale(w / 240, h / 320)
    drawDataCard(ctx, item)
    ctx.restore()
  }

  if (item.rarity === "rare" && !reducedMotion) drawHoloSweep(ctx, now, w, h)
  ctx.restore()
}

function drawDataCard(ctx, item) {
  const rar = RARITY[item.rarity]
  roundRect(ctx, -116, -156, 232, 312, 11)
  ctx.fillStyle = "#fdfcf7"
  ctx.fill()
  ctx.lineWidth = 7
  if (item.rarity === "rare") {
    const gradient = ctx.createLinearGradient(-120, -160, 120, 160)
    ;["#ff6b6b", "#ffd93d", "#6bcb77", "#4d96ff", "#c77dff"].forEach(
      (color, i) => gradient.addColorStop(i / 4, color),
    )
    ctx.strokeStyle = gradient
  } else ctx.strokeStyle = rar.color
  ctx.stroke()

  ctx.fillStyle = "#172d45"
  ctx.textAlign = "left"
  ctx.textBaseline = "top"
  fitFont(ctx, item.name, 18, 212)
  ctx.fillText(item.name, -106, -147)
  const sub = item.symbol
    ? `${item.symbol} · Atomic no. ${item.number}`
    : `${pretty(item.formula)} · ${item.madeFrom.map((id) => BY_ID[id].symbol).join(" + ")}`
  ctx.font = "11px sans-serif"
  ctx.fillText(sub, -106, -123)
  ctx.textAlign = "right"
  ctx.font = "9px sans-serif"
  ctx.fillText(`STB ${item.stability}`, 106, -122)
  drawCreature(ctx, item.id, 0, -56, 45)

  ctx.textAlign = "left"
  ctx.fillStyle = "#354557"
  ctx.font = "10px sans-serif"
  wrapText(ctx, `${item.state} · Found in: ${item.foundIn}`, -106, 0, 212, 12)
  ctx.fillStyle = "#172d45"
  ctx.font = "bold 10px sans-serif"
  ctx.fillText("Did you know?", -106, 32)
  let factSize = 10
  ctx.font = `${factSize}px sans-serif`
  while (
    textLines(ctx, item.fact, 212).length * (factSize + 2) > 47 &&
    factSize > 8
  ) {
    factSize -= 0.5
    ctx.font = `${factSize}px sans-serif`
  }
  wrapText(ctx, item.fact, -106, 46, 212, factSize + 2)

  ctx.font = "bold 10px sans-serif"
  ctx.fillText(`Move: ${item.move}`, -106, 101)
  ctx.fillText(`Weakness: ${item.weakness}`, -106, 116)
  ctx.fillStyle = "#43546b"
  ctx.font = "bold 11px sans-serif"
  ctx.fillText(
    `${"★".repeat(rar.stars)} ${item.rarity.toUpperCase()}`,
    -106,
    137,
  )
}

function fitFont(ctx, value, initialSize, width) {
  let size = initialSize
  ctx.font = `bold ${size}px sans-serif`
  while (ctx.measureText(value).width > width && size > initialSize * 0.6) {
    size -= 0.5
    ctx.font = `bold ${size}px sans-serif`
  }
}

function textLines(ctx, value, maxWidth) {
  const lines = []
  for (const paragraph of String(value ?? "").split("\n")) {
    let line = ""
    for (const word of paragraph.trim().split(/\s+/)) {
      const next = line ? `${line} ${word}` : word
      if (line && ctx.measureText(next).width > maxWidth) {
        lines.push(line)
        line = word
      } else line = next
      // An unbroken long word must fit too, without clipping the next field.
      while (ctx.measureText(line).width > maxWidth && line.length > 1) {
        let end = line.length - 1
        while (end > 1 && ctx.measureText(line.slice(0, end)).width > maxWidth)
          end--
        lines.push(line.slice(0, end))
        line = line.slice(end)
      }
    }
    lines.push(line)
  }
  return lines
}

function circle(ctx, x, y, radius, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.fill()
}
