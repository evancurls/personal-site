import { useState } from 'react'
import type { ReactNode } from 'react'
import { hours, serviceLink, steamCoverUrl, steamImageUrl } from '../content/activity'
import type { SteamAchievementShowcase, SteamGame } from '../content/activity'

function SteamArtwork({ sources, fallback, icon = false }: { sources: (string | undefined)[]; fallback: ReactNode; icon?: boolean }) {
  const [failed, setFailed] = useState<string[]>([])
  const src = sources.map(steamImageUrl).find((source): source is string => !!source && !failed.includes(source))
  return <span className={`steam-artwork${icon ? ' is-icon' : ''}`} aria-hidden="true">
    {src ? <img src={src} alt="" width={icon ? 64 : 300} height={icon ? 64 : 300} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setFailed((previous) => [...previous, src])} /> : <span className="steam-artwork-fallback">{fallback}</span>}
  </span>
}

function SteamLink({ url, label, className, children }: { url: string; label: string; className: string; children: ReactNode }) {
  const href = serviceLink(url, 'steam')
  return href ? <a className={className} href={href} aria-label={label}>{children}</a> : <div className={className}>{children}</div>
}

export function SteamGameGrid({ games, empty, recent = false }: { games: SteamGame[]; empty: string; recent?: boolean }) {
  if (!games.length) return <p className="activity-empty">{empty}</p>
  const List = recent ? 'ul' : 'ol'
  return <List className="steam-game-grid" aria-label={recent ? 'Recently played games' : 'Most played games'}>{games.slice(0, recent ? 3 : 9).map((game, index) => {
    const cover = steamCoverUrl(game.id)
    return <li key={`${game.id}-${index}`}>
      <SteamLink url={game.url} label={`${recent ? '' : `${index + 1}. `}${game.name} — ${hours(game.minutes)}${recent ? ' in the past two weeks' : ' total'} — Open on Steam`} className="steam-game-card">
        <SteamArtwork sources={[cover, cover?.replace('library_600x900.jpg', 'header.jpg'), game.iconUrl]} fallback={game.name.split(/\s+/).slice(0, 2).map((word) => [...word][0]).join('')} />
        <span className="steam-game-caption"><span className="steam-game-name" title={game.name}>{game.name}</span><span className="steam-game-time">{hours(game.minutes)}</span></span>
      </SteamLink>
    </li>
  })}</List>
}

function rarity(percent: number | null) {
  if (percent === null) return 'Unlocked'
  const label = percent > 0 && percent < .1 ? '<0.1' : new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(percent)
  return `${label}% of players`
}

export function AchievementShowcase({ showcase, connected }: { showcase?: SteamAchievementShowcase; connected: boolean }) {
  if (!showcase?.items.length) return <p className="activity-empty">{!connected ? 'Unlocked achievements will appear here once Steam is connected.' : !showcase || !showcase.gamesAvailable ? 'Achievements are private or unavailable.' : 'No unlocked achievements in these games yet.'}</p>
  return <>
    <ul className="steam-achievements" aria-label="Unlocked achievement showcase">{showcase.items.slice(0, 6).map((achievement) => {
      const date = achievement.unlockedAt ? new Date(achievement.unlockedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : null
      const label = `${achievement.name} — ${achievement.gameName}. ${rarity(achievement.globalPercent)}.${date ? ` Unlocked ${date}.` : ''}${achievement.description ? ` ${achievement.description}` : ''}`
      return <li key={achievement.id}>
        <SteamLink url={achievement.url} label={label} className="steam-achievement-card">
          <SteamArtwork sources={[achievement.iconUrl]} fallback="✧" icon />
          <span className="steam-achievement-name" title={achievement.description ? `${achievement.name} — ${achievement.description}` : achievement.name}>{achievement.name}</span>
          <span className="steam-achievement-game" title={achievement.gameName}>{achievement.gameName}</span>
          <span className="steam-achievement-rarity">{rarity(achievement.globalPercent)}</span>
          {date && <time className="steam-achievement-date" dateTime={achievement.unlockedAt!}>{date}</time>}
        </SteamLink>
      </li>
    })}</ul>
    <p className="activity-caption">From {showcase.gamesChecked} recent and most-played {showcase.gamesChecked === 1 ? 'game' : 'games'}.{showcase.gamesAvailable < showcase.gamesChecked && ' Some games have no public achievement data.'}</p>
  </>
}
