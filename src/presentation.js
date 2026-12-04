import { BY_ID, cardSrc } from "./data.js"

// These panels only present the Engine's state. All selection and card opening
// still go through the same Lab events used by the canvas.
export function mountPresentation(engine, canvas) {
  const frame = document.getElementById("game-frame")
  const controller = new AbortController()
  const panels = ["preview-first", "preview-second"].map((id) =>
    createPreview(document.getElementById(id), engine, controller.signal),
  )
  const fitCanvas = () => {
    if (!frame.clientWidth || !frame.clientHeight) return
    const scale = Math.min(frame.clientWidth / 800, frame.clientHeight / 600)
    // Preserve the renderer's 4:3 pointer geometry and device-pixel resolution.
    canvas.style.width = `${800 * scale}px`
    canvas.style.height = `${600 * scale}px`
  }
  const observer =
    typeof ResizeObserver === "function" ? new ResizeObserver(fitCanvas) : null
  observer?.observe(frame)
  window.addEventListener("resize", fitCanvas, { signal: controller.signal })
  document.addEventListener("fullscreenchange", fitCanvas, {
    signal: controller.signal,
  })
  fitCanvas()

  return {
    update(lab) {
      const selected = lab.selected.map((uid) =>
        lab.inventory.find((sample) => sample.uid === uid),
      )
      const samples = lab.fusion
        ? [{ id: lab.fusion.a }, { id: lab.fusion.b }]
        : lab.popup
          ? [{ id: lab.popup.id }]
          : lab.screen === "fuse"
            ? selected
            : lab.screen === "lab"
              ? [lab.inventory.at(-1), lab.inventory.at(-2)]
              : []

      panels.forEach((panel, index) => {
        const slot = index === 0 ? "First element" : "Second element"
        const title = lab.popup
          ? index === 0
            ? "New discovery"
            : "Discovery quiz"
          : lab.screen === "lab"
            ? index === 0
              ? "Latest catch"
              : "Previous catch"
            : slot
        const empty = lab.popup
          ? {
              name: "Learn about your discovery",
              hint: "View the card, then close it to return to the quiz.",
            }
          : lab.screen === "dex"
            ? {
                name:
                  index === 0 ? "Your Creature Dex" : "Read every discovery",
                hint: "Click an unlocked card for a close-up.",
              }
            : lab.screen === "fuse"
              ? {
                  name:
                    index === 0
                      ? "Choose your first element"
                      : "Choose a partner",
                  hint: "Select a card from your samples below the cauldron.",
                }
              : {
                  name:
                    index === 0 ? "Catch an element" : "Catch another creature",
                  hint: "Click a floating creature in the lab.",
                }
        panel.update(samples[index], title, empty)
      })
    },
    dispose() {
      observer?.disconnect()
      controller.abort()
    },
  }
}

function createPreview(section, engine, signal) {
  const button = section.querySelector(".preview-button")
  const image = section.querySelector(".preview-image")
  const fallback = section.querySelector(".preview-fallback")
  const title = section.querySelector(".preview-kicker")
  const name = section.querySelector(".preview-name")
  const action = section.querySelector(".preview-action")
  const note = section.querySelector(".preview-note")
  let currentId
  let signature = ""

  button.addEventListener(
    "click",
    () => {
      if (currentId && !button.disabled) engine.notify("inspectCard", currentId)
    },
    { signal },
  )
  image.addEventListener(
    "error",
    () => {
      image.hidden = true
      fallback.hidden = !currentId
    },
    { signal },
  )

  return {
    update(sample, heading, empty) {
      const entry = BY_ID[sample?.id]
      const nextSignature = `${entry?.id ?? ""}:${heading}:${empty.name}`
      if (signature === nextSignature) return
      signature = nextSignature
      title.textContent = heading
      section.dataset.empty = String(!entry)
      button.disabled = !entry

      if (entry) {
        if (currentId !== entry.id) {
          image.alt = `${entry.name} illustrated chemistry card`
          image.hidden = false
          fallback.hidden = true
          fallback.textContent = entry.symbol ?? entry.formula
          fallback.style.setProperty("--card-color", entry.color)
          image.src = cardSrc(entry.id)
        }
        currentId = entry.id
        name.textContent = entry.name
        action.textContent = "View card ↗"
        note.textContent = "Open the card to read its facts up close."
        button.setAttribute("aria-label", `View ${entry.name} card`)
      } else {
        currentId = undefined
        image.hidden = true
        image.removeAttribute("src")
        fallback.hidden = true
        name.textContent = empty.name
        action.textContent = empty.hint
        note.textContent = "No timer. Take your time."
        button.removeAttribute("aria-label")
      }
    },
  }
}
