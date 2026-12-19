import { ActivitySection, SnapshotNote } from '../components/Activity'
import { SteamGameGrid } from '../components/SteamHighlights'
import { activityProfiles, hours, parseSteamStats, serviceLink } from '../content/activity'
import type { StatsSnapshot, SteamStats } from '../content/activity'
import { useStats } from '../hooks/useStats'

export function SteamContent({ snapshot }: { snapshot: StatsSnapshot<SteamStats> }) {
  const data = snapshot.data
  const href = serviceLink(data?.profile.url || activityProfiles.steam, 'steam')
  const metrics = [
    ['Games owned', data?.gamesOwned?.toLocaleString('en-US') ?? '—'],
    ['Games played', data?.gamesPlayed?.toLocaleString('en-US') ?? '—'],
    ['Recorded playtime', hours(data?.totalMinutes ?? null)],
    ['Past two weeks', hours(data?.recentMinutes ?? null)],
  ]
  return <>
    <ActivitySection id="steam-profile" title="On Steam">
      {data ? <p>{data.profile.name}{data.level !== null && <> · Level {data.level}</>}{href && <> · <a href={href}>Steam profile ↗</a></>}</p> : <><p className="activity-empty">My gaming stats will appear here once Steam is connected.</p>{href && <p className="activity-profile-link"><a href={href}>My Steam profile ↗</a></p>}</>}
    </ActivitySection>
    <ActivitySection id="steam-library" title="Library">
      <dl className="activity-metrics">{metrics.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      {data && !data.libraryVisible && <p className="activity-empty">Game details are private or unavailable.</p>}
    </ActivitySection>
    <ActivitySection id="steam-recent" title="Recently played"><SteamGameGrid recent games={data?.recentGames ?? []} empty={data ? (data.recentMinutes === null ? 'Recent activity is private or unavailable.' : 'No games played in the past two weeks.') : 'The latest games will appear here.'} /><p className="activity-caption">Playtime over the past two weeks.</p></ActivitySection>
    <ActivitySection id="steam-favorites" title="Most played"><SteamGameGrid games={data?.mostPlayed ?? []} empty={data ? (data.libraryVisible ? 'No recorded playtime yet.' : 'Playtime is private or unavailable.') : 'A few longtime favorites, coming soon.'} /><p className="activity-caption">Ranked by total recorded playtime.</p></ActivitySection>
    {/* <ActivitySection id="steam-achievements" title="Achievement showcase"><AchievementShowcase showcase={data?.achievementShowcase} connected={!!data} /></ActivitySection> */}
    <SnapshotNote snapshot={snapshot} service="Steam" />
  </>
}

export default function Steam() {
  const state = useStats('steam', parseSteamStats)
  return <div className="activity-page">
    <h1 className="sr-only">Steam</h1>
    {state.status === 'loading' && <p className="activity-message" role="status">Loading gaming stats…</p>}
    {state.status === 'error' && <p className="activity-message" role="alert">Gaming stats are temporarily unavailable. Please try again later.</p>}
    {state.status === 'loaded' && <SteamContent snapshot={state.snapshot} />}
  </div>
}
