import type { ReactNode } from 'react'
import type { ActivityItem, StatsSnapshot } from '../content/activity'
import { serviceLink } from '../content/activity'

export function ActivitySection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section className="activity-section" aria-labelledby={`${id}-heading`}><h2 id={`${id}-heading`}>{title}</h2><div className="activity-body">{children}</div></section>
}

export function ActivityList({ items, service, empty, ranked = false }: { items: ActivityItem[]; service: 'spotify' | 'steam'; empty: string; ranked?: boolean }) {
  if (!items.length) return <p className="activity-empty">{empty}</p>
  const List = ranked ? 'ol' : 'ul'
  return <List className={`activity-list ${ranked ? 'is-ranked' : ''}`}>{items.map((item, index) => {
    const href = serviceLink(item.url, service)
    return <li key={`${item.id}-${index}`}>
      {ranked && <span className="activity-rank" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>}
      <span className="activity-name">{href ? <a href={href}>{item.name}</a> : item.name}</span>
      {item.detail && <><span className="activity-leader" aria-hidden="true" /><span className="activity-detail">{item.detail}</span></>}
    </li>
  })}</List>
}

export function SnapshotNote({ snapshot, service }: { snapshot: StatsSnapshot<unknown>; service: 'Spotify' | 'Steam' }) {
  if (!snapshot.updatedAt) return null
  return <p className="snapshot-note">Data from {service} · Last synced <time dateTime={snapshot.updatedAt}>{new Date(snapshot.updatedAt).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })}</time></p>
}
