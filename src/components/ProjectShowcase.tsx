import { useEffect, useRef, useState } from 'react'
import type { Project } from '../content/types'

export default function ProjectShowcase({ project }: { project: Project }) {
  const viewport = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [loaded, setLoaded] = useState(false)
  const showcase = project.showcase

  useEffect(() => {
    const element = viewport.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  if (!showcase) return null
  let url: URL
  try {
    url = new URL(showcase.url)
    if (url.protocol !== 'https:' || url.username || url.password) return null
  } catch { return null }

  const headingId = `${project.slug}-showcase-heading`
  return <section className="project-showcase" aria-labelledby={headingId}>
    {/* <div className="project-showcase-heading">
      <div><p className="project-showcase-eyebrow">Live project</p><h2 id={headingId}>{project.title} in action</h2></div>
      <a className="project-launch" href={url.href} target="_blank" rel="noopener noreferrer">Open live app <span aria-hidden="true">↗</span><span className="sr-only"> in a new tab</span></a>
    </div> */}
    <p className="project-showcase-description">{showcase.description}</p>
    <div className="project-browser">
      <div className="project-browser-bar">
        <span className="project-browser-dots" aria-hidden="true"><i /><i /><i /></span>
        <a href={url.href} target="_blank" rel="noopener noreferrer">{url.hostname}<span className="sr-only"> — open in a new tab</span></a>
        <span className="project-live-label"><span aria-hidden="true" />Live</span>
      </div>
      <div className="project-demo-viewport" ref={viewport}>
        {!loaded && <p className="project-demo-loading" role="status">Loading live preview…</p>}
        <iframe
          className="project-live-frame"
          src={url.href}
          title={`${project.title} live application`}
          width="1280"
          height="800"
          loading="lazy"
          sandbox="allow-scripts allow-same-origin allow-forms allow-presentation"
          allow="fullscreen"
          allowFullScreen
          referrerPolicy="no-referrer"
          style={{ zoom: width > 0 ? width / 1280 : 1, visibility: loaded && width > 0 ? 'visible' : 'hidden' }}
          onLoad={() => setLoaded(true)}
        />
      </div>
    </div>
    <p className="project-demo-caption">Interactive preview · <a href={url.href} target="_blank" rel="noopener noreferrer">Open the full app in a new tab ↗</a></p>
    <dl className="project-showcase-features">{showcase.features.map((feature) => <div key={feature.title}><dt>{feature.title}</dt><dd>{feature.description}</dd></div>)}</dl>
  </section>
}
