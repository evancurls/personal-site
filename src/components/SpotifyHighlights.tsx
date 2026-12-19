import { useState } from 'react'
import type { ReactNode } from 'react'
import { serviceLink, spotifyImageUrl } from '../content/activity'
import type { SpotifyItem } from '../content/activity'

function Artwork({ item, artist = false, priority = false }: { item: SpotifyItem; artist?: boolean; priority?: boolean }) {
  const src = spotifyImageUrl(item.imageUrl)
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const initials = item.name.trim().split(/\s+/).slice(0, 2).map((word) => [...word][0]).join('')
  return <span className="spotify-artwork" aria-hidden="true">
    {src && failedSrc !== src
      ? <img src={src} alt="" width="300" height="300" loading={priority ? 'eager' : 'lazy'} decoding="async" referrerPolicy="no-referrer" onError={() => setFailedSrc(src)} />
      : <span className="spotify-artwork-fallback">{artist ? initials : '♪'}</span>}
  </span>
}

function SpotifyLink({ item, rank, className, children }: { item: SpotifyItem; rank?: number; className: string; children: ReactNode }) {
  const href = serviceLink(item.url, 'spotify')
  return href
    ? <a className={className} href={href} aria-label={`${rank ? `${rank}. ` : ''}${item.name}${item.detail ? ` by ${item.detail}` : ''} — Open in Spotify`}>{children}</a>
    : <div className={className}>{children}</div>
}

export function ArtistRanking({ items, empty }: { items: SpotifyItem[]; empty: string }) {
  if (!items.length) return <p className="activity-empty">{empty}</p>
  return <ol className="spotify-artists" aria-label="Top five artists">{items.slice(0, 5).map((item, index) => <li key={`${item.id}-${index}`}>
    <SpotifyLink item={item} rank={index + 1} className="spotify-artist-row">
      <span className="spotify-artist-rank" aria-hidden="true">{index + 1}</span>
      <Artwork item={item} artist priority={index === 0} />
      <span className="spotify-artist-name">{item.name}</span>
      {serviceLink(item.url, 'spotify') && <span className="spotify-artist-open" aria-hidden="true">↗</span>}
    </SpotifyLink>
  </li>)}</ol>
}

export function TrackMosaic({ items, empty, recent = false }: { items: SpotifyItem[]; empty: string; recent?: boolean }) {
  if (!items.length) return <p className="activity-empty">{empty}</p>
  const List = recent ? 'ul' : 'ol'
  return <List className="spotify-mosaic" aria-label={recent ? 'Recently played tracks' : 'Top nine tracks'}>{items.slice(0, recent ? 3 : 9).map((item, index) => <li key={`${item.id}-${index}`}>
    <SpotifyLink item={item} rank={recent ? undefined : index + 1} className="spotify-track-tile">
      <Artwork item={item} />
      <span className="spotify-track-caption"><span className="spotify-track-name" title={item.name}>{item.name}</span>{item.detail && <span className="spotify-track-artist" title={item.detail}>{item.detail}</span>}</span>
    </SpotifyLink>
  </li>)}</List>
}
