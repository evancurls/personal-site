import { useEffect, useState } from 'react'
import type { StatsSnapshot } from '../content/activity'

type State<T> = { status: 'loading' } | { status: 'loaded'; snapshot: StatsSnapshot<T> } | { status: 'error' }

export function useStats<T>(service: 'spotify' | 'steam', parse: (value: unknown) => StatsSnapshot<T>): State<T> {
  const [state, setState] = useState<State<T>>({ status: 'loading' })
  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      try {
        const response = await fetch(`./stats/${service}.json`, { cache: 'no-cache', signal: controller.signal })
        if (!response.ok) throw new Error('Unable to load stats')
        const snapshot = parse(await response.json())
        if (!controller.signal.aborted) setState({ status: 'loaded', snapshot })
      } catch {
        if (!controller.signal.aborted) setState({ status: 'error' })
      }
    }
    void load()
    return () => controller.abort()
  }, [service, parse])
  return state
}
