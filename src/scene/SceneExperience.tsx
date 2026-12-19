import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'
import type { AlpineScene } from './renderAlpine'
import { SceneClock } from './clock'
import SceneTimeControls from './SceneTimeControls'
import './scene.css'

function subscribeMotion(callback: () => void) {
  const query = window.matchMedia('(prefers-reduced-motion: reduce)')
  query.addEventListener('change', callback)
  return () => query.removeEventListener('change', callback)
}
function motionSnapshot() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches }
function serverMotionSnapshot() { return true }

export default function SceneExperience({ children }: { children: ReactNode }) {
  const [clock] = useState(() => new SceneClock())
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
  useEffect(() => {
    const visibility = () => clock.setHidden(document.hidden, performance.now(), Date.now())
    visibility()
    document.addEventListener('visibilitychange', visibility)
    return () => document.removeEventListener('visibilitychange', visibility)
  }, [clock])

  useEffect(() => {
    let cancelled = false
    void import('./renderAlpine').then(({ createAlpineScene }) => {
      if (cancelled || !canvas.current) return
      engine.current = createAlpineScene(canvas.current, clock)
      setReady(true)
    }).catch(() => { if (!cancelled) setFailed(true) })
    return () => { cancelled = true; engine.current?.dispose(); engine.current = null }
  }, [clock])
  useEffect(() => { engine.current?.setPlaying(playing) }, [playing, ready])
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
        <p id="landscape-description" className="sr-only">A three-dimensional alpine valley with snowy terrain, pine forests, a curved masonry viaduct, and a red train. Lighting follows Geneva local time. Drag or scroll the time slider to explore the day, play a time lapse, or select Now to return to live time.</p>
        {(!ready || failed) && <p className="landscape-status" role="status">{failed ? 'This landscape needs a browser with WebGL enabled.' : 'Preparing the landscape…'}</p>}
        <SceneTimeControls clock={clock} active={viewing} playing={playing} onToggleTrain={() => setMotionOverride(!playing)} onClose={() => dialog.current?.close()} />
      </dialog>
    </div>
  )
}
