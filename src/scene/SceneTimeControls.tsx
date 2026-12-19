import { useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import type { SceneClock } from './clock'
import { dayTimeline, formatGenevaDate, formatGenevaTime, genevaDay, genevaZoneName, MINUTE } from './time'

export default function SceneTimeControls({ clock, active, playing, onToggleTrain, onClose }: {
  clock: SceneClock; active: boolean; playing: boolean; onToggleTrain: () => void; onClose: () => void
}) {
  const timeline = useRef<HTMLDivElement>(null)
  const range = useRef<HTMLInputElement>(null)
  const cursor = useRef<HTMLDivElement>(null)
  const [snapshot, setSnapshot] = useState(() => {
    const now = Date.now(), sceneTime = clock.read(performance.now(), now)
    return { now, sceneTime, mode: clock.mode, ...genevaDay(sceneTime) }
  })
  const { now, sceneTime, start, end } = snapshot
  const previewTime = snapshot.mode === 'live' ? null : sceneTime
  const lapsing = snapshot.mode === 'lapse'
  const mode = lapsing ? 'Time lapse' : previewTime === null ? 'Live' : 'Preview'
  const maximumMinute = (end - start) / MINUTE - 1
  const solarDay = useMemo(() => dayTimeline(start, end), [start, end])

  useEffect(() => {
    if (!active) return
    let frame = 0, publishedAt = -Infinity, publishedMinute = -1, publishedSecond = -1
    let publishedMode = clock.mode
    let day = genevaDay(Date.now())
    const update = (frameTime: number) => {
      frame = requestAnimationFrame(update)
      if (document.hidden) return
      const now = Date.now(), sceneTime = clock.read(frameTime, now)
      if (sceneTime < day.start || sceneTime >= day.end) day = genevaDay(sceneTime)
      const maximum = (day.end - day.start) / MINUTE - 1
      const minute = Math.max(0, Math.min(maximum, (sceneTime - day.start) / MINUTE))
      // Native slider and cursor follow the display clock at refresh rate. Only
      // the small text panel reconciles in React, at most ten times per second.
      if (range.current) { range.current.max = String(maximum); range.current.value = String(minute) }
      if (cursor.current) cursor.current.style.left = `calc(8px + (100% - 16px) * ${minute / maximum})`
      const changed = clock.mode !== publishedMode || Math.floor(now / 1000) !== publishedSecond || Math.floor(sceneTime / MINUTE) !== publishedMinute
      if (changed && (frameTime - publishedAt >= 100 || clock.mode !== publishedMode)) {
        publishedAt = frameTime; publishedMode = clock.mode
        publishedSecond = Math.floor(now / 1000); publishedMinute = Math.floor(sceneTime / MINUTE)
        setSnapshot({ now, sceneTime, mode: clock.mode, ...day })
      }
    }
    frame = requestAnimationFrame(update)
    return () => cancelAnimationFrame(frame)
  }, [clock, active])

  useEffect(() => {
    const element = timeline.current
    if (!element) return
    const scroll = (event: WheelEvent) => {
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY
      if (!delta || event.ctrlKey) return
      event.preventDefault()
      const pixels = delta * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 600 : 1)
      clock.shift(pixels / 4, performance.now(), Date.now())
    }
    element.addEventListener('wheel', scroll, { passive: false })
    return () => element.removeEventListener('wheel', scroll)
  }, [clock])

  function keyboardTime(event: KeyboardEvent<HTMLInputElement>) {
    const minutes: Record<string, number> = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -60, PageUp: 60 }
    if (event.key in minutes) {
      event.preventDefault()
      clock.shift(minutes[event.key], performance.now(), Date.now())
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault()
      clock.preview(event.key === 'Home' ? start : end - MINUTE)
    }
  }
  function returnToNow() { clock.returnToNow() }
  function toggleLapse() { clock.toggleLapse(performance.now(), Date.now()) }

  return (
    <div className="landscape-controls">
      <div className="landscape-heading">
        <div className="landscape-caption"><h2 id="landscape-title">Alpine crossing</h2><p>{formatGenevaDate(sceneTime)}</p></div>
        <div className="landscape-clock"><span>Geneva · now</span><time dateTime={new Date(now).toISOString()}>{formatGenevaTime(now, true)} <small>{genevaZoneName(now)}</small></time></div>
      </div>
      <div className="landscape-time-heading"><label htmlFor="landscape-time">Scene time <strong>{formatGenevaTime(sceneTime)}</strong> <span>{genevaZoneName(sceneTime)}</span></label><span className={`landscape-mode${previewTime === null ? ' is-live' : ''}`}>{mode}</span></div>
      <div ref={timeline} className="landscape-timeline">
        <svg className="landscape-solar-arc" viewBox="0 0 600 60" preserveAspectRatio="none" aria-hidden="true"><path d={`${solarDay.path} L600,58 L0,58 Z`} className="landscape-day-fill" /><path d={solarDay.path} /></svg>
        <div className="landscape-sun-times" aria-hidden="true">
          {solarDay.sunrise !== null && <span style={{ left: `${solarDay.fraction(solarDay.sunrise) * 100}%` }}>↑ {formatGenevaTime(solarDay.sunrise)}</span>}
          {solarDay.sunset !== null && <span style={{ left: `${solarDay.fraction(solarDay.sunset) * 100}%` }}>↓ {formatGenevaTime(solarDay.sunset)}</span>}
        </div>
        <div className="landscape-time-cursor" ref={cursor} aria-hidden="true" />
        <input ref={range} id="landscape-time" type="range" min="0" max={maximumMinute} step="0.01" defaultValue="0"
          aria-label="Time of day in Geneva" aria-describedby="landscape-time-help"
          aria-valuetext={`${formatGenevaTime(sceneTime)} ${genevaZoneName(sceneTime)}, ${formatGenevaDate(sceneTime)}`}
          onKeyDown={keyboardTime}
          onChange={(event) => clock.preview(start + Number(event.target.value) * MINUTE)} />
        <div className="landscape-time-ticks" aria-hidden="true">{solarDay.ticks.map((tick) => <span key={tick.label} style={{ left: `${tick.fraction * 100}%` }}>{tick.label}</span>)}</div>
      </div>
      <p id="landscape-time-help" className="landscape-time-help">Drag or scroll to explore · arrow keys for minutes<span className="sr-only">. Sunrise {solarDay.sunrise === null ? 'unavailable' : formatGenevaTime(solarDay.sunrise)}. Sunset {solarDay.sunset === null ? 'unavailable' : formatGenevaTime(solarDay.sunset)}.</span></p>
      <div className="landscape-actions">
        <div className="landscape-playback"><button type="button" aria-pressed={lapsing} title={lapsing ? 'Pause time lapse' : 'Start time lapse'} onClick={toggleLapse}>Time Lapse</button><button type="button" onClick={returnToNow} aria-pressed={previewTime === null}>Now</button></div>
        <button type="button" aria-pressed={playing} onClick={onToggleTrain}>{playing ? 'Pause train' : 'Play train'}</button>
        <button type="button" className="landscape-close" onClick={onClose}>Back to the page <span aria-hidden="true">↗</span></button>
      </div>
    </div>
  )
}
