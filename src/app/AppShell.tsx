import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { useAppData } from '../data/AppData'
import type { Route } from '../lib/router'

const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.900, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
const TABS = [
  { to: 'ballot', label: 'My ballot', icon: <path {...line} d="M6 3.500h12v17H6zM9 8h1m3 0h2M9 12h1m3 0h2M9 16h1m3 0h2" /> },
  { to: 'map', label: 'Map', icon: <><path {...line} d="M12 21s-6.500-6-6.500-11a6.500 6.500 0 0 1 13 0c0 5-6.500 11-6.500 11z" /><circle {...line} cx="12" cy="10" r="2.200" /></> },
  { to: 'measures', label: 'Measures', icon: <><path {...line} d="M9.500 9a2.600 2.600 0 1 1 3.700 2.400c-.8.400-1.200.9-1.200 1.800" /><circle cx="12" cy="16.800" r="1.200" fill="currentColor" /><circle {...line} cx="12" cy="12" r="9" /></> },
  { to: 'quiz', label: 'Match', icon: <path {...line} d="M4 8h9m5 0h2M4 16h2m5 0h9M15.500 5.500v5M8.500 13.500v5" /> },
  { to: 'more', label: 'More', icon: <path {...line} strokeWidth={3} d="M5.500 12h.01M12 12h.01M18.500 12h.01" /> },
]
/** Where the back button goes when someone opened a deep link, and what it says. */
const PARENT: Partial<Record<Route['page'], [string, string]>> = {
  measure: ['measures', 'Measures'], results: ['quiz', 'Match quiz'], candidate: ['candidates', 'Candidates'], compare: ['candidates', 'Candidates'], official: ['candidates', 'Candidates'],
  quick: ['ballot', 'My ballot'], notes: ['ballot', 'My ballot'], offices: ['ballot', 'My ballot'], home: ['ballot', 'My ballot'],
}

export function AppShell({ route, onAsk, children }: { route: Route; onAsk: () => void; children: ReactNode }) {
  const { ballot } = useAppData()
  const hash = window.location.hash.slice(1)
  const main = useRef<HTMLElement>(null)
  const stack = useRef<string[]>([])
  const places = useRef<Record<string, number>>({})
  const here = useRef(hash)
  const root = TABS.find((t) => t.to === route.page)
  const [tab, setTab] = useState(root?.to ?? (PARENT[route.page] ? (['measures', 'quiz', 'ballot'].find((t) => t === PARENT[route.page]![0]) ?? 'more') : 'more'))
  if (root && root.to !== tab) setTab(root.to)

  // Going back returns to the same spot on the page. Going forward starts at the top.
  useLayoutEffect(() => {
    const s = stack.current
    const back = s.length > 1 && s.at(-2) === hash
    if (back) s.pop()
    else if (root) stack.current = [hash]
    else if (s.at(-1) !== hash) s.push(hash)
    here.current = hash
    main.current!.scrollTop = back ? places.current[hash] ?? 0 : 0
  }, [hash, root])

  const parent = PARENT[route.page] ?? ['more', 'More']
  const goBack = (e: React.MouseEvent) => { if (stack.current.length > 1) { e.preventDefault(); window.history.back() } }
  const first = route.page === 'home' && !ballot
  return (
    <div className="stage">
      <div className="frame">
        <a href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus() }} className="sr-only z-50 bg-blue p-4 font-medium text-void focus:not-sr-only focus:absolute focus:top-2 focus:left-2">Skip to content</a>
        {!first && (
          <header className="bar z-20 shrink-0 border-b border-line bg-void">
            <div className="flex h-14 items-center justify-between gap-2 px-3">
              {root ? (ballot && <a href="#home" className="flex min-h-11 min-w-0 items-center gap-2 rounded-pill px-2 text-lg font-semibold tracking-tight"><i aria-hidden className="foil h-3 w-5 shrink-0 rounded-[50%]" /><span className="truncate">{ballot.local?.city || ballot.place.city || ballot.rules.name} {ballot.place.zip}</span><span className="sr-only">Change location</span><span aria-hidden className="text-dim">⌄</span></a>)
                : <a href={`#${parent[0]}`} onClick={goBack} className="flex min-h-11 items-center gap-2 rounded-pill pr-3 pl-1 text-lg font-medium text-blue"><svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6"><path {...line} strokeWidth={2.400} d="m15 5-7 7 7 7" /></svg>Back</a>}
              <button type="button" onClick={onAsk} className="ml-auto min-h-11 shrink-0 rounded-pill border border-edge px-5 font-medium">Ask</button>
            </div>
          </header>
        )}
        <main ref={main} id="main" tabIndex={-1} onScroll={(e) => { places.current[here.current] = e.currentTarget.scrollTop }} className="relative min-h-0 flex-1 overflow-x-clip overflow-y-auto">{children}</main>
        {!first && (
          <nav aria-label="Main" className="tabs z-20 grid shrink-0 grid-cols-5 border-t border-line bg-panel">
            {TABS.map((t) => (
              <a key={t.to} href={`#${t.to}`} aria-current={root === t ? 'page' : t.to === tab ? 'true' : undefined} className={`flex min-h-16 flex-col items-center justify-center gap-1 text-[13px] leading-none font-medium -outline-offset-3 ${t.to === tab ? 'text-ink' : 'text-dim'}`}>
                <span className={`flex h-8 w-14 items-center justify-center rounded-[50%] border transition-colors ${t.to === tab ? 'border-ink bg-ink text-void' : 'border-transparent'}`}><svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6">{t.icon}</svg></span>
                {t.label}
              </a>
            ))}
          </nav>
        )}
      </div>
      <p className="beside text-lg text-dim"><b className="block text-2xl font-medium text-ink">Phone app format</b>Open this page on your phone and it fills the whole screen.</p>
    </div>
  )
}

export function AppPage({ children }: { children: ReactNode }) {
  return <div className="enter space-y-7 px-4 pt-5 pb-10">{children}</div>
}
