import { useSyncExternalStore } from 'react'

// Hash routes work on any static host, including GitHub Pages, without rewrites.
function subscribe(callback: () => void) {
  window.addEventListener('hashchange', callback)
  return () => window.removeEventListener('hashchange', callback)
}
function snapshot() {
  return window.location.hash.slice(1).replace(/\/$/, '') || '/'
}
export function usePath() {
  return useSyncExternalStore(subscribe, snapshot, () => '/')
}
