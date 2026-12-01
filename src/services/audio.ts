/**
 * Âm thanh tổng hợp bằng Web Audio: không cần file âm thanh nào.
 * - Hiệu ứng ngắn (pop, tim, meo, tưới nước, xu…)
 * - Nhạc nền kiểu hộp nhạc, tự sinh giai điệu nhẹ nhàng trên âm giai ngũ cung
 * - Tiếng mưa khi trời mưa
 * Trình duyệt chỉ cho phát âm thanh sau cú bấm đầu tiên, nên gọi unlock() lúc đó.
 */

export type Sfx =
  | 'pop'
  | 'heart'
  | 'meow'
  | 'purr'
  | 'water'
  | 'coin'
  | 'harvest'
  | 'shutter'
  | 'ding'
  | 'plop'
  | 'blip'
  | 'whoosh'
  | 'click'

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12)

/** Vòng hợp âm C – Am – F – G, mỗi hợp âm là các nốt MIDI. */
const PROGRESSION = [
  [60, 64, 67],
  [57, 60, 64],
  [53, 57, 60],
  [55, 59, 62],
]
const PENTA = [72, 74, 76, 79, 81, 84, 86, 88]
const BEAT = 60 / 72 / 2 // nốt móc đơn ở 72 bpm

class CozyAudio {
  private ctx: AudioContext | null = null
  private master!: GainNode
  private musicGain!: GainNode
  private sfxGain!: GainNode
  private ambientGain!: GainNode
  private delay!: DelayNode
  private noise: AudioBuffer | null = null
  private musicTimer: ReturnType<typeof setInterval> | null = null
  private nextNoteTime = 0
  private step = 0
  private lastMelody = 3
  private rainSource: AudioBufferSourceNode | null = null
  private enabled = true
  private musicVol = 0.5
  private sfxVol = 0.7

  /** Khởi tạo sau cú bấm đầu tiên của người chơi. */
  unlock(): void {
    if (typeof window === 'undefined' || !('AudioContext' in window)) return
    if (!this.ctx) {
      const ctx = new AudioContext()
      this.ctx = ctx
      this.master = ctx.createGain()
      this.master.connect(ctx.destination)
      this.musicGain = ctx.createGain()
      this.sfxGain = ctx.createGain()
      this.ambientGain = ctx.createGain()
      // Tiếng vọng nhẹ cho nhạc nền thêm mơ màng.
      this.delay = ctx.createDelay(2)
      this.delay.delayTime.value = BEAT * 3
      const feedback = ctx.createGain()
      feedback.gain.value = 0.28
      const wet = ctx.createGain()
      wet.gain.value = 0.35
      this.delay.connect(feedback).connect(this.delay)
      this.delay.connect(wet).connect(this.master)
      this.musicGain.connect(this.master)
      this.musicGain.connect(this.delay)
      this.sfxGain.connect(this.master)
      this.ambientGain.connect(this.master)
      this.noise = this.makeNoise(2)
      this.applyVolumes()
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume()
  }

  get ready(): boolean {
    return !!this.ctx
  }

  setVolumes(enabled: boolean, music: number, sfx: number): void {
    this.enabled = enabled
    this.musicVol = music
    this.sfxVol = sfx
    this.applyVolumes()
    if (!enabled) this.stopMusic()
  }

  private applyVolumes(): void {
    if (!this.ctx) return
    const t = this.ctx.currentTime
    this.master.gain.setTargetAtTime(this.enabled ? 1 : 0, t, 0.05)
    this.musicGain.gain.setTargetAtTime(this.musicVol * 0.16, t, 0.1)
    this.sfxGain.gain.setTargetAtTime(this.sfxVol * 0.5, t, 0.02)
    this.ambientGain.gain.setTargetAtTime(this.sfxVol * 0.6, t, 0.3)
  }

  // ---------- Nhạc nền ----------

  startMusic(): void {
    if (!this.ctx || !this.enabled || this.musicTimer) return
    this.nextNoteTime = this.ctx.currentTime + 0.2
    this.step = 0
    this.musicTimer = setInterval(() => this.schedule(), 100)
  }

  stopMusic(): void {
    if (this.musicTimer) clearInterval(this.musicTimer)
    this.musicTimer = null
  }

  private schedule(): void {
    const ctx = this.ctx
    if (!ctx) return
    while (this.nextNoteTime < ctx.currentTime + 0.4) {
      const bar = Math.floor(this.step / 8) % PROGRESSION.length
      const beat = this.step % 8
      const chord = PROGRESSION[bar]
      if (beat === 0) {
        this.tone(midi(chord[0] - 12), this.nextNoteTime, 'sine', 0.5, BEAT * 7, this.musicGain)
        chord.forEach((n, i) => this.tone(midi(n), this.nextNoteTime + i * 0.03, 'sine', 0.12, BEAT * 6, this.musicGain))
      }
      // Giai điệu: bước nhỏ trên âm giai ngũ cung, thỉnh thoảng nghỉ.
      if (Math.random() < (beat % 2 === 0 ? 0.7 : 0.35)) {
        const move = [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)]
        this.lastMelody = Math.min(PENTA.length - 1, Math.max(0, this.lastMelody + move))
        this.tone(midi(PENTA[this.lastMelody]), this.nextNoteTime, 'triangle', 0.32, BEAT * 3, this.musicGain)
      }
      this.nextNoteTime += BEAT
      this.step++
    }
  }

  // ---------- Mưa ----------

  setRain(on: boolean): void {
    const ctx = this.ctx
    if (!ctx || !this.noise) return
    if (on && !this.rainSource) {
      const src = ctx.createBufferSource()
      src.buffer = this.noise
      src.loop = true
      const lp = ctx.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.value = 1400
      const hp = ctx.createBiquadFilter()
      hp.type = 'highpass'
      hp.frequency.value = 400
      const g = ctx.createGain()
      g.gain.value = 0
      g.gain.setTargetAtTime(0.12, ctx.currentTime, 1.2)
      src.connect(lp).connect(hp).connect(g).connect(this.ambientGain)
      src.start()
      this.rainSource = src
    } else if (!on && this.rainSource) {
      const src = this.rainSource
      this.rainSource = null
      try {
        src.stop(ctx.currentTime + 0.1)
      } catch {
        // đã dừng
      }
    }
  }

  // ---------- Hiệu ứng ----------

  play(name: Sfx): void {
    const ctx = this.ctx
    if (!ctx || !this.enabled) return
    const t = ctx.currentTime
    const out = this.sfxGain
    switch (name) {
      case 'pop':
        this.sweep(520, 880, t, 0.09, 'sine', 0.5, out)
        break
      case 'click':
        this.tone(1200, t, 'sine', 0.15, 0.05, out)
        break
      case 'blip':
        this.tone(midi(PENTA[Math.floor(Math.random() * PENTA.length)]), t, 'triangle', 0.4, 0.18, out)
        break
      case 'heart':
        this.tone(midi(84), t, 'triangle', 0.35, 0.18, out)
        this.tone(midi(88), t + 0.08, 'triangle', 0.35, 0.25, out)
        break
      case 'coin':
        this.tone(midi(83), t, 'square', 0.12, 0.1, out)
        this.tone(midi(88), t + 0.07, 'square', 0.12, 0.3, out)
        break
      case 'harvest':
        ;[72, 76, 79, 84].forEach((n, i) => this.tone(midi(n), t + i * 0.07, 'triangle', 0.35, 0.35, out))
        break
      case 'ding':
        this.tone(midi(88), t, 'sine', 0.4, 1.4, out)
        this.tone(midi(95), t, 'sine', 0.12, 1, out)
        break
      case 'plop':
        this.sweep(380, 110, t, 0.18, 'sine', 0.6, out)
        break
      case 'meow':
        this.meow(t, out)
        break
      case 'purr':
        this.purr(t, out)
        break
      case 'water':
        this.noiseBurst(t, 0.5, 'bandpass', 1800, 600, 0.5, out)
        break
      case 'shutter':
        this.noiseBurst(t, 0.05, 'highpass', 3000, 3000, 0.6, out)
        this.noiseBurst(t + 0.09, 0.06, 'highpass', 2500, 2500, 0.5, out)
        break
      case 'whoosh':
        this.noiseBurst(t, 0.4, 'bandpass', 400, 1600, 0.25, out)
        break
    }
  }

  private tone(freq: number, at: number, type: OscillatorType, vol: number, dur: number, out: AudioNode): void {
    const ctx = this.ctx!
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = type
    osc.frequency.value = freq
    g.gain.setValueAtTime(0.0001, at)
    g.gain.exponentialRampToValueAtTime(vol, at + 0.012)
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur)
    osc.connect(g).connect(out)
    osc.start(at)
    osc.stop(at + dur + 0.05)
  }

  private sweep(from: number, to: number, at: number, dur: number, type: OscillatorType, vol: number, out: AudioNode): void {
    const ctx = this.ctx!
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(from, at)
    osc.frequency.exponentialRampToValueAtTime(to, at + dur)
    g.gain.setValueAtTime(vol, at)
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur + 0.05)
    osc.connect(g).connect(out)
    osc.start(at)
    osc.stop(at + dur + 0.1)
  }

  /** "Meo~": âm răng cưa qua bộ lọc, cao độ lên rồi xuống. */
  private meow(at: number, out: AudioNode): void {
    const ctx = this.ctx!
    const osc = ctx.createOscillator()
    const filter = ctx.createBiquadFilter()
    const g = ctx.createGain()
    const base = 620 + Math.random() * 120
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(base, at)
    osc.frequency.linearRampToValueAtTime(base * 1.55, at + 0.12)
    osc.frequency.linearRampToValueAtTime(base * 0.9, at + 0.38)
    filter.type = 'bandpass'
    filter.Q.value = 3
    filter.frequency.setValueAtTime(900, at)
    filter.frequency.linearRampToValueAtTime(1800, at + 0.12)
    filter.frequency.linearRampToValueAtTime(1000, at + 0.38)
    g.gain.setValueAtTime(0.0001, at)
    g.gain.exponentialRampToValueAtTime(0.35, at + 0.04)
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.42)
    osc.connect(filter).connect(g).connect(out)
    osc.start(at)
    osc.stop(at + 0.45)
  }

  /** Tiếng rừ rừ: tiếng ồn trầm nhịp 24 lần/giây. */
  private purr(at: number, out: AudioNode): void {
    const ctx = this.ctx!
    if (!this.noise) return
    const src = ctx.createBufferSource()
    src.buffer = this.noise
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 180
    const g = ctx.createGain()
    const lfo = ctx.createOscillator()
    const lfoGain = ctx.createGain()
    lfo.frequency.value = 24
    lfoGain.gain.value = 0.5
    g.gain.setValueAtTime(0.0001, at)
    g.gain.exponentialRampToValueAtTime(0.9, at + 0.15)
    g.gain.exponentialRampToValueAtTime(0.0001, at + 1.1)
    lfo.connect(lfoGain).connect(g.gain)
    src.connect(lp).connect(g).connect(out)
    src.start(at)
    lfo.start(at)
    src.stop(at + 1.2)
    lfo.stop(at + 1.2)
  }

  private noiseBurst(at: number, dur: number, type: BiquadFilterType, f0: number, f1: number, vol: number, out: AudioNode): void {
    const ctx = this.ctx!
    if (!this.noise) return
    const src = ctx.createBufferSource()
    src.buffer = this.noise
    const filter = ctx.createBiquadFilter()
    filter.type = type
    filter.frequency.setValueAtTime(f0, at)
    filter.frequency.exponentialRampToValueAtTime(f1, at + dur)
    const g = ctx.createGain()
    g.gain.setValueAtTime(vol, at)
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur)
    src.connect(filter).connect(g).connect(out)
    src.start(at, Math.random())
    src.stop(at + dur + 0.05)
  }

  private makeNoise(seconds: number): AudioBuffer {
    const ctx = this.ctx!
    const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    return buf
  }
}

export const audio = new CozyAudio()

/** Gọi ngắn gọn từ bất kỳ đâu. Không làm gì nếu âm thanh chưa sẵn sàng hoặc đã tắt. */
export const sfx = (name: Sfx) => audio.play(name)
