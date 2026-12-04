const NOTES = {
  catch: [660, 880],
  fusion: [392, 494, 587, 784],
  discovery: [523, 659, 784, 1047],
  correct: [523, 659, 784],
  incorrect: [330, 294],
  "no-reaction": [140, 115],
  win: [392, 494, 587, 784, 988],
}
const VOLUME = 0.045
const NOTE_DURATION = 0.11
const NOTE_GAP = 0.075

export function createSounds(isMuted) {
  let context = null
  return {
    unlock() {
      if (isMuted()) return
      try {
        const Audio = window.AudioContext || window.webkitAudioContext
        if (!Audio) return
        context ??= new Audio()
        if (context.state === "suspended") context.resume().catch(() => {})
      } catch {
        context = null
      }
    },
    play(name) {
      if (!context || context.state !== "running" || isMuted()) return
      try {
        if (name === "cook") {
          playBubbles(context)
          return
        }
        ;(NOTES[name] ?? []).forEach((frequency, index) => {
          const oscillator = context.createOscillator(),
            gain = context.createGain()
          const start = context.currentTime + index * NOTE_GAP
          oscillator.type = name === "no-reaction" ? "triangle" : "sine"
          oscillator.frequency.value = frequency
          gain.gain.setValueAtTime(0, start)
          gain.gain.linearRampToValueAtTime(VOLUME, start + 0.012)
          gain.gain.exponentialRampToValueAtTime(0.001, start + NOTE_DURATION)
          oscillator.connect(gain)
          gain.connect(context.destination)
          oscillator.start(start)
          oscillator.stop(start + NOTE_DURATION)
          oscillator.onended = () => {
            oscillator.disconnect()
            gain.disconnect()
          }
        })
      } catch {
        /* Sound is optional; a restricted audio context must not stop play. */
      }
    },
  }
}

function playBubbles(context) {
  for (let index = 0; index < 6; index++) {
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    const start = context.currentTime + index * 0.17
    oscillator.type = "sine"
    oscillator.frequency.setValueAtTime(190 + (index % 3) * 90, start)
    oscillator.frequency.exponentialRampToValueAtTime(70, start + 0.12)
    gain.gain.setValueAtTime(0.001, start)
    gain.gain.linearRampToValueAtTime(VOLUME * 0.5, start + 0.018)
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.13)
    oscillator.connect(gain)
    gain.connect(context.destination)
    oscillator.start(start)
    oscillator.stop(start + 0.14)
    oscillator.onended = () => {
      oscillator.disconnect()
      gain.disconnect()
    }
  }
}
