/**
 * 零依赖 Web Audio 合成音效模块（抽牌、攻击命中、护盾、中毒、胜利）
 */
class SoundEngine {
  constructor() {
    this.muted = false
    this.ctx = null
  }

  ensure() {
    if (this.muted) return null
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext
      if (Ctx) this.ctx = new Ctx()
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  tone(freq, dur, type = 'triangle', gainVal = 0.14, freqEnd = null) {
    const ctx = this.ensure()
    if (!ctx) return
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, now)
    if (freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + dur)
    gain.gain.setValueAtTime(gainVal, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + dur)
  }

  playCard() {
    this.tone(440, 0.08, 'sine', 0.09, 680)
  }

  hit() {
    this.tone(180, 0.14, 'sawtooth', 0.14, 58)
  }

  shield() {
    this.tone(520, 0.14, 'triangle', 0.12, 780)
  }

  poison() {
    this.tone(320, 0.16, 'sine', 0.1, 190)
  }

  heal() {
    this.tone(523, 0.12, 'sine', 0.1, 659)
    setTimeout(() => this.tone(659, 0.16, 'sine', 0.1, 784), 80)
  }

  win() {
    const notes = [523, 659, 784, 1046]
    notes.forEach((f, idx) => setTimeout(() => this.tone(f, 0.22, 'triangle', 0.13), idx * 95))
  }

  lose() {
    this.tone(260, 0.25, 'sawtooth', 0.1, 130)
  }
}

export const sfx = new SoundEngine()
