import { genevaDay, LAPSE_DURATION, MINUTE } from './time'

export type ClockMode = 'live' | 'preview' | 'lapse'

// The renderer and controls sample one monotonic clock. React never drives frames.
export class SceneClock {
  mode: ClockMode = 'live'
  private timestamp = 0
  private anchor = 0
  private start = 0
  private duration = 0
  private hidden = false

  read(frameTime: number, wallTime: number) {
    if (this.mode === 'live') return wallTime
    if (this.mode !== 'lapse' || this.hidden) return this.timestamp
    const elapsed = Math.max(0, frameTime - this.anchor)
    return this.start + (this.timestamp - this.start + elapsed * this.duration / LAPSE_DURATION) % this.duration
  }

  preview(timestamp: number) {
    const { start, end } = genevaDay(timestamp)
    this.start = start
    this.duration = end - start
    this.timestamp = Math.max(start, Math.min(end - 1, timestamp))
    this.mode = 'preview'
  }

  shift(minutes: number, frameTime: number, wallTime: number) {
    const timestamp = this.read(frameTime, wallTime)
    const { start, end } = genevaDay(timestamp)
    this.preview(Math.max(start, Math.min(end - MINUTE, timestamp + minutes * MINUTE)))
  }

  toggleLapse(frameTime: number, wallTime: number) {
    const wasLapsing = this.mode === 'lapse'
    this.preview(this.read(frameTime, wallTime))
    if (!wasLapsing) { this.mode = 'lapse'; this.anchor = frameTime }
  }

  returnToNow() { this.mode = 'live' }

  setHidden(hidden: boolean, frameTime: number, wallTime: number) {
    if (hidden === this.hidden) return
    this.timestamp = this.read(frameTime, wallTime)
    this.anchor = frameTime
    this.hidden = hidden
  }
}
