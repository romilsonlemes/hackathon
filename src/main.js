import { Engine } from "@inglorious/engine/core/engine.js"
import { createRenderer } from "@inglorious/renderer-2d/index.js"

import { getImage } from "./cards.js"
import game from "./game.js"
import { mountPresentation } from "./presentation.js"
import { createSounds } from "./sounds.js"

const canvas = document.getElementById("canvas")
const engine = new Engine(createRenderer(canvas), game)
const controller = new AbortController()
const sounds = createSounds(() => engine.getState().lab?.isMuted)
let animationFrame
let revision = -1
let muted
let lastStatus = ""
let lastScreen = ""
let presentation

try {
  getImage(`${import.meta.env.BASE_URL}art/fusion-reference.webp`)
  await engine.init()
  presentation = mountPresentation(engine, canvas)
  engine.notify(
    "motionPreference",
    window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  )
  engine.start()

  document.addEventListener("pointerdown", () => sounds.unlock(), {
    capture: true,
    signal: controller.signal,
  })
  document.getElementById("sound-button")?.addEventListener(
    "click",
    () => {
      engine.notify("soundToggle")
      sounds.unlock()
    },
    { signal: controller.signal },
  )
  document
    .getElementById("restart-button")
    ?.addEventListener("click", () => engine.notify("restart"), {
      signal: controller.signal,
    })
  document.getElementById("fullscreen-button")?.addEventListener(
    "click",
    async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen()
        else
          await document.getElementById("game-workspace")?.requestFullscreen?.()
      } catch {
        document.getElementById("game-status").textContent =
          "Fullscreen is unavailable in this browser. You can keep playing here."
      }
    },
    { signal: controller.signal },
  )
  document.addEventListener(
    "fullscreenchange",
    () => {
      const expanded = Boolean(document.fullscreenElement)
      const button = document.getElementById("fullscreen-button")
      button?.setAttribute("aria-pressed", String(expanded))
      button?.setAttribute(
        "aria-label",
        expanded ? "Exit fullscreen" : "Open game in fullscreen",
      )
      const label = document.getElementById("fullscreen-label")
      if (label)
        label.textContent = expanded ? "Exit full screen" : "Full screen"
    },
    { signal: controller.signal },
  )
  animationFrame = requestAnimationFrame(updateChrome)
  // The supplied demo helper is deliberately available only in development.
  if (import.meta.env.DEV) window.engine = engine
} catch (error) {
  console.error("Unable to start Element Fusion Lab:", error)
  const message = document.getElementById("startup-error")
  if (message) {
    message.hidden = false
    message.textContent =
      "The lab could not start. Check the terminal for an error, then refresh this page."
  }
}

function updateChrome() {
  if (controller.signal.aborted) return
  const lab = engine.getState().lab
  if (lab) {
    presentation?.update(lab)
    if (lastScreen !== lab.screen) {
      lastScreen = lab.screen
      const shell = document.querySelector(".app-shell")
      if (shell) shell.dataset.screen = lab.screen
    }
    if (lab.revision !== revision) {
      revision = lab.revision
      sounds.play(lab.notice)
    }
    if (muted !== lab.isMuted) {
      muted = lab.isMuted
      document
        .getElementById("sound-button")
        ?.setAttribute("aria-pressed", String(muted))
      const label = document.getElementById("sound-label")
      if (label) label.textContent = muted ? "Sound off" : "Sound on"
    }
    const status = lab.detailId
      ? "Card close-up open. Click Close or the large card to return. The game is paused."
      : lab.popup
        ? "Discovery quiz open. Your new creature is already in the Dex."
        : (lab.message?.text ??
          `${Object.keys(lab.dex).length} of 20 cards discovered. Score ${lab.score}. Quiz streak ${lab.streak}.`)
    if (status !== lastStatus) {
      lastStatus = status
      const message = document.getElementById("game-status")
      if (message) message.textContent = status
    }
    const restart = document.getElementById("restart-button")
    if (restart)
      restart.disabled = Boolean(lab.popup || lab.fusion || lab.detailId)
  }
  animationFrame = requestAnimationFrame(updateChrome)
}

if (import.meta.hot)
  import.meta.hot.dispose(() => {
    controller.abort()
    presentation?.dispose()
    cancelAnimationFrame(animationFrame)
    engine.stop()
    if (window.engine === engine) delete window.engine
  })
