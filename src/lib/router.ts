import { useSyncExternalStore } from 'react'

/** Routes are plain #names (letters, digits, hyphens), for example #ballot or #candidate-dana-okafor. */
export type Route =
  | { page: 'home' | 'dashboard' | 'ballot' | 'candidates' | 'quiz' | 'results' | 'impact' | 'account' | 'design' | 'guide' | 'words' | 'quick' | 'measures' | 'map' | 'more' | 'offices' | 'notes' | 'not-found' }
  | { page: 'candidate' | 'compare' | 'measure' | 'official'; id: string }

const SIMPLE = ['dashboard', 'ballot', 'candidates', 'quiz', 'results', 'impact', 'account', 'design', 'guide', 'words', 'quick', 'measures', 'map', 'more', 'offices', 'notes'] as const

export function parseRoute(hash: string): Route {
  const name = hash.replace(/^#/, '')
  if (name === '' || name === 'home') return { page: 'home' }
  for (const page of ['candidate', 'compare', 'measure', 'official'] as const) {
    if (name.startsWith(`${page}-`)) return { page, id: name.slice(page.length + 1) }
  }
  const simple = SIMPLE.find((p) => p === name)
  return { page: simple ?? 'not-found' }
}

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export function useHash() {
  return useSyncExternalStore(subscribe, () => window.location.hash)
}

export function go(name: string) {
  window.location.hash = name
}
