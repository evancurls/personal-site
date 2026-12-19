import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'
import type { AlpineScene } from './renderAlpine'
import { sceneLights } from './palette'
import type { SceneLight } from './palette'
import './scene.css'

function subscribeMotion(callback: () => void) {
  const query = window.matchMedia('(prefers-reduced-motion: reduce)')
  query.addEventListener('change', callback)
  return () => query.removeEventListener('change', callback)
}
function motionSnapshot() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches }
function serverMotionSnapshot() { return true }

export default function SceneExperience({ children }: { children: ReactNode }) {
  const [light, setLight] = useState<SceneLight>('sunset')
  const [viewing, setViewing] = useState(false)
  const [motionOverride, setMotionOverride] = useState<boolean | null>(null)
  const reducedMotion = useSyncExternalStore(subscribeMotion, motionSnapshot, serverMotionSnapshot)
  const playing = motionOverride ?? !reducedMotion
  const canvas = useRef<HTMLCanvasElement>(null)
  const engine = useRef<AlpineScene | null>(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const shouldReturnFocus = useRef(false)
  const currentLight = sceneLights.find((item) => item.value === light)!

  useEffect(() => {
    let cancelled = false
    void import('./renderAlpine').then(({ createAlpineScene }) => {
      if (cancelled || !canvas.current) return
      engine.current = createAlpineScene(canvas.current)
      setReady(true)
    }).catch(() => { if (!cancelled) setFailed(true) })
    return () => { cancelled = true; engine.current?.dispose(); engine.current = null }
  }, [])
  useEffect(() => { engine.current?.setPlaying(playing) }, [playing, ready])
  useEffect(() => { engine.current?.setLight(light) }, [light, ready])
  useEffect(() => { engine.current?.setExpanded(viewing, !reducedMotion) }, [viewing, ready, reducedMotion])

  useEffect(() => {
    if (!viewing && shouldReturnFocus.current) {
      opener.current?.focus()
      shouldReturnFocus.current = false
    }
  }, [viewing])

  function open() {
    shouldReturnFocus.current = true
    dialog.current?.showModal()
    setViewing(true)
  }

  return (
    <div className={`scene-experience${viewing ? ' is-viewing' : ''}`}>
      <div className="landscape-backdrop" aria-hidden="true"><canvas ref={canvas} /></div>
      {children}
      <button ref={opener} type="button" className="landscape-open" onClick={open} aria-haspopup="dialog"><span aria-hidden="true">⌁</span> View the landscape</button>
      <dialog ref={dialog} className="landscape-dialog" aria-labelledby="landscape-title" aria-describedby="landscape-description" onClose={() => setViewing(false)}>
        <p id="landscape-description" className="sr-only">A three-dimensional alpine valley with snowy terrain, pine forests, a curved masonry viaduct, and a red train. Choose a lighting study or pause the train.</p>
        {(!ready || failed) && <p className="landscape-status" role="status">{failed ? 'This landscape needs a browser with WebGL enabled.' : 'Preparing the landscape…'}</p>}
        <div className="landscape-controls">
          <div className="landscape-caption"><h2 id="landscape-title">Alpine crossing</h2><p>{currentLight.description}</p></div>
          <div className="landscape-light-picker" role="group" aria-label="Scene lighting">{sceneLights.map(({ value, label }) => <button type="button" key={value} aria-pressed={light === value} onClick={() => setLight(value)}>{label}</button>)}</div>
          <div className="landscape-actions">
            <button type="button" aria-pressed={playing} onClick={() => setMotionOverride(!playing)}>{playing ? 'Pause train' : 'Play train'}</button>
            <button type="button" className="landscape-close" onClick={() => dialog.current?.close()}>Back to the page <span aria-hidden="true">↗</span></button>
          </div>
        </div>
      </dialog>
    </div>
  )
}
