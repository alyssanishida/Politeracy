import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import type { Route } from '../lib/router'
import { AppPage } from '../app/AppShell'
import { APP } from '../lib/format'
import { Glow } from './Glow'
import { Sticker } from './Sticker'
import { OutLink } from './ui'

/** One tab for each feature. The feature list on the first page uses the same names. */
const NAV = [
  { to: 'ballot', label: 'My ballot', pages: ['ballot', 'quick'] },
  { to: 'map', label: 'Voting map', pages: ['map'] },
  { to: 'measures', label: 'Measures', pages: ['measures', 'measure'] },
  { to: 'quiz', label: 'Match quiz', pages: ['quiz', 'results'] },
  { to: 'candidates', label: 'Candidates', pages: ['candidates', 'candidate', 'compare', 'official'] },
  { to: 'dashboard', label: 'Dates', pages: ['dashboard'] },
  { to: 'impact', label: 'Affects me', pages: ['impact'] },
  { to: 'guide', label: 'How to vote', pages: ['guide', 'words'] },
]
const FOOTER = [['quick', 'Quick ballot'], ['words', 'Word list'], ['account', 'Your data'], ['design', 'Design system']]

export function Shell({ route, onAsk, children }: { route: Route; onAsk: () => void; children: ReactNode }) {
  const strip = useRef<HTMLElement>(null)
  // On a phone the tabs scroll sideways, so bring the current one into view.
  useEffect(() => {
    const nav = strip.current
    const tab = nav?.querySelector<HTMLElement>('[aria-current]')
    if (nav) nav.scrollLeft = tab ? tab.offsetLeft - (nav.clientWidth - tab.offsetWidth) / 2 : 0
  }, [route.page])
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}
        className="sr-only z-50 bg-blue p-4 font-medium text-void focus:not-sr-only focus:fixed focus:left-2 focus:top-2">Skip to content</a>
      <header className="sticky top-0 z-30 border-b border-line bg-void/90 backdrop-blur-xl">
        <div className="flex flex-wrap items-center">
          <a href="#home" className="flex min-h-16 flex-1 items-center gap-2.5 px-4 text-xl font-semibold tracking-tight md:px-6"><i aria-hidden className="foil h-3.5 w-6 rounded-[50%]" />PoLiteracy</a>
          <nav ref={strip} aria-label="Features" className="relative flex gap-1 overflow-x-auto px-3 [scrollbar-width:none] max-lg:order-last max-lg:w-full max-lg:border-t max-lg:border-line">
            {NAV.map((n) => {
              const active = n.pages.includes(route.page)
              return (
                <a key={n.to} href={`#${n.to}`} aria-current={active ? 'page' : undefined}
                  className={`my-1 flex min-h-10 shrink-0 items-center rounded-pill px-4 text-base font-medium transition-colors -outline-offset-2 ${active ? 'bg-ink text-void' : 'text-dim hover:bg-hover hover:text-ink'}`}>{n.label}</a>
              )
            })}
          </nav>
          <button type="button" onClick={onAsk} className="mr-3 ml-1 min-h-11 rounded-pill bg-ink px-6 font-medium text-void transition hover:brightness-90 md:mr-6">Ask</button>
        </div>
        <span aria-hidden className="scan" />
      </header>
      <main id="main" tabIndex={-1} className="flex-1">{children}</main>
      <footer className="relative motion-safe:-mt-[var(--feed)]">
        {/* The box. Its back edge sits behind the sheet and its front covers the sheet, so the page slides into the slot. */}
        <div aria-hidden className="mx-auto h-9 max-w-[84rem] rounded-t-[28px] border border-b-0 border-line bg-raised" />
        <div className="relative z-10 min-h-[var(--feed)] border-t border-line bg-panel">
          <div aria-hidden className="foil mx-auto h-[3px] max-w-[82rem] rounded-pill shadow-[0_0_50px_10px_#4a74ff40]" />
          <div aria-hidden className="absolute inset-0 overflow-hidden"><Glow kind="dome" className="absolute -right-24 -bottom-60 w-[30rem] opacity-80 max-lg:hidden" /></div>
          <div className="relative mx-auto flex max-w-7xl items-center gap-6 px-4 py-10 md:gap-10 md:px-8">
            <Sticker symbol="voted" text="EVERY VOTE COUNTS" className="h-28 w-28 -rotate-6 max-sm:hidden md:h-40 md:w-40" />
            <div>
              <p className="max-w-2xl text-dim">PoLiteracy is nonpartisan. It shows what is on your ballot, never how to vote. Facts were checked on December 29 and 30, 2026, and things can change. Confirm dates and rules with your election office or at <OutLink url="https://vote.gov/">vote.gov</OutLink>.</p>
              <ul className="mt-2 flex flex-wrap gap-x-6 font-medium">
                {FOOTER.map(([to, label]) => (
                  <li key={to}><a href={`#${to}`} className="inline-flex min-h-11 items-center underline decoration-1 underline-offset-4 hover:decoration-2">{label}</a></li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

/**
 * Every page is a ballot sheet. When its end reaches the bottom of the screen the sheet holds still,
 * and the ballot box rises over the blank stub. Only the stub is ever covered.
 */
function SitePage({ children }: { children: ReactNode }) {
  const sheet = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState(0)
  useLayoutEffect(() => {
    const watch = new ResizeObserver(() => setHeight(sheet.current!.offsetHeight))
    watch.observe(sheet.current!)
    return () => watch.disconnect()
  }, [])
  return (
    <div className="px-2 pt-4 sm:px-5 sm:pt-6">
      <div ref={sheet} style={{ '--at': `min(calc(var(--top) + 16px), calc(100dvh - ${height}px))` } as CSSProperties}
        className="relative z-[1] mx-auto flex min-h-[calc(100dvh-var(--top)-16px)] max-w-7xl flex-col rounded-t-[28px] border border-b-0 border-line bg-void/95 motion-safe:sticky motion-safe:top-[var(--at)]">
        <div aria-hidden className="timing-x h-9 shrink-0 border-b border-line" />
        <div className="flex flex-1">
          <div aria-hidden className="timing-y w-9 shrink-0 border-r border-line max-lg:hidden" />
          <div className="enter min-w-0 flex-1 space-y-10 px-4 py-10 sm:px-8 lg:px-12">{children}</div>
        </div>
        <div aria-hidden className="flex h-[var(--feed)] shrink-0 justify-center border-t border-dashed border-line pt-6 font-mono text-sm text-dim motion-reduce:h-20">End of sheet</div>
      </div>
      <div aria-hidden className="motion-safe:h-[var(--feed)]" />
    </div>
  )
}

export const Page = APP ? AppPage : SitePage
