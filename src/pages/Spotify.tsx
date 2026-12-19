import { useState } from 'react'
import { PageHeading } from '../components/Content'
import { ActivitySection, SnapshotNote } from '../components/Activity'
import { ArtistRanking, TrackMosaic } from '../components/SpotifyHighlights'
import { activityProfiles, listeningPeriods, parseSpotifyStats, serviceLink } from '../content/activity'
import type { ListeningPeriod, SpotifyStats, StatsSnapshot } from '../content/activity'
import { useStats } from '../hooks/useStats'

export function SpotifyContent({ snapshot }: { snapshot: StatsSnapshot<SpotifyStats> }) {
  const [period, setPeriod] = useState<ListeningPeriod>('short_term')
  const data = snapshot.data
  const href = serviceLink(data?.profile.url || activityProfiles.spotify, 'spotify')
  return <>
    <ActivitySection id="spotify-listening" title="Listening">
      {data ? <p>{data.profile.name}{href && <> · <a href={href}>Open in Spotify ↗</a></>}</p> : <><p className="activity-empty">My listening stats will appear here once Spotify is connected.</p>{href && <p className="activity-profile-link"><a href={href}>My Spotify profile ↗</a></p>}</>}
      <div className="period-picker" role="group" aria-label="Listening period">{listeningPeriods.map(({ key, label }) => <button key={key} type="button" aria-pressed={period === key} onClick={() => setPeriod(key)}>{label}</button>)}</div>
    </ActivitySection>
    <ActivitySection id="spotify-artists" title="Top artists"><ArtistRanking items={data?.top[period].artists ?? []} empty={data ? 'No top artists available for this period yet.' : 'A few favorite artists, coming soon.'} /></ActivitySection>
    <ActivitySection id="spotify-tracks" title="Top tracks"><TrackMosaic items={data?.top[period].tracks ?? []} empty={data ? 'No top tracks available for this period yet.' : 'The songs on repeat will live here.'} /></ActivitySection>
    <ActivitySection id="spotify-recent" title="Recently played"><TrackMosaic recent items={data?.recentTracks ?? []} empty={data ? 'No recent listening available.' : 'Recent listens will appear here.'} /></ActivitySection>
    {/* <p className="activity-footnote">Rankings reflect listening affinity over approximately 4 weeks, 6 months, or the past year.</p> */}
    <SnapshotNote snapshot={snapshot} service="Spotify" />
  </>
}

export default function Spotify() {
  const state = useStats('spotify', parseSpotifyStats)
  return <div className="activity-page">
    <PageHeading title="Spotify" description="What’s been on repeat." />
    {state.status === 'loading' && <p className="activity-message" role="status">Loading listening stats…</p>}
    {state.status === 'error' && <p className="activity-message" role="alert">Listening stats are temporarily unavailable. Please try again later.</p>}
    {state.status === 'loaded' && <SpotifyContent snapshot={state.snapshot} />}
  </div>
}
