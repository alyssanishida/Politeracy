import { useEffect, useRef } from 'react'
import { AddressForm } from '../components/AddressForm'
import { Glow, type GlowKind } from '../components/Glow'
import { Page } from '../components/Shell'
import { Sticker } from '../components/Sticker'
import { COVERAGE } from '../data'
import { useAppData } from '../data/AppData'
import { useAsk } from '../lib/ask'
import { daysUntil, longDate } from '../lib/dates'
import { go } from '../lib/router'

export function Home() {
  const { ballot } = useAppData()
  return (
    <>
      <div className="overflow-x-clip border-b border-line">
        <div className="mx-auto grid max-w-7xl px-4 md:px-8 lg:grid-cols-[1.15fr_1fr] lg:gap-10">
          <div className="enter relative z-10 flex flex-col justify-center py-12 motion-safe:lg:sticky motion-safe:lg:top-[var(--top)] lg:h-[calc(100dvh-var(--top))]">
            <h1 tabIndex={-1} className="display text-[clamp(4.6rem,min(14vw,20dvh),11rem)]">Know your ballot.</h1>
            <p className="mt-6 max-w-xl text-xl text-dim">Your dates, races, and measures in plain English, for any U.S. ZIP code. A source for every claim. No one telling you how to vote.</p>
            <div className="mt-8"><AddressForm onFound={() => go('ballot')} /></div>
            {ballot && <p className="mt-4 text-lg">Been here before? <a href="#ballot" className="inline-block py-1 font-medium text-blue underline decoration-1 underline-offset-4">Go to your {ballot.local?.city || ballot.place.state} ballot</a></p>}
          </div>
          <BallotDrop />
        </div>
      </div>
      <Page>
        <Numbers />
        <h2 className="display pt-6 text-[clamp(3rem,8vw,6rem)]">Where do you want to start?</h2>
        <Bento />
      </Page>
    </>
  )
}

/** Counted from the app's own data. */
function Numbers() {
  const facts: [number, string][] = [[COVERAGE.zips, 'ZIP codes, each with its own ballot page'], [COVERAGE.members, 'members of Congress, with votes and integrity checks'], [COVERAGE.states, 'sets of voting rules, for every state and D.C.'], [COVERAGE.candidates, 'Chicago candidates for the February 2027 election']]
  return (
    <dl className="grid gap-x-8 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">
      {facts.map(([n, text]) => <div key={text} className="flex flex-col-reverse justify-end border-t border-line pt-4"><dt className="mt-3 max-w-56 text-dim">{text}</dt><dd className="numeral text-7xl sm:text-8xl">{n.toLocaleString('en-US')}</dd></div>)}
    </dl>
  )
}

function Bento() {
  const ask = useAsk()
  const days = daysUntil(COVERAGE.election_day)
  const tiles: { to: string; name: string; text: string; size: string; glow: GlowKind; place: string }[] = [
    { to: 'dashboard', name: 'Dates', text: days >= 0 ? `Days until Chicago votes on ${longDate(COVERAGE.election_day)}. Any ZIP code gets its own dates.` : 'Your deadlines, countdown, and where to vote.', size: 'lg:col-span-3 lg:row-span-2 min-h-[30rem]', glow: 'sun', place: 'inset-0' },
    { to: 'ballot', name: 'My ballot', text: 'Tap a line to open its dates, people, and questions.', size: 'lg:col-span-3', glow: 'oval', place: '-top-10 right-0 w-72' },
    { to: 'map', name: 'Voting map', text: 'The closest places to vote, on a map.', size: 'lg:col-span-3', glow: 'pair', place: '-top-8 right-0 w-64' },
    { to: 'measures', name: 'Measures', text: 'What changes, who is for and against, and who could feel it.', size: 'lg:col-span-3', glow: 'check', place: '-top-6 right-0 w-64' },
    { to: 'candidates', name: 'Candidates', text: 'Backgrounds, votes, money, and integrity checks.', size: 'lg:col-span-3', glow: 'people', place: '-top-12 left-1/2 w-72 -translate-x-1/2' },
    { to: 'quiz', name: 'Match quiz', text: 'See who lines up with you, and the votes that show why.', size: 'lg:col-span-2', glow: 'dial', place: '-top-4 left-1/2 w-48 -translate-x-1/2' },
    { to: 'impact', name: 'Affects me', text: 'What the data says about people like you. Optional and private.', size: 'lg:col-span-2', glow: 'bars', place: '-top-4 left-1/2 w-52 -translate-x-1/2' },
    { to: 'guide', name: 'How to vote', text: 'A step-by-step plan, with extra help for first-timers.', size: 'lg:col-span-2', glow: 'check', place: '-top-4 left-1/2 w-52 -translate-x-1/2' },
  ]
  const shell = 'tile rounded-box group relative flex h-full min-h-96 w-full lg:min-h-80 flex-col justify-end border border-line bg-void p-6 text-left hover:border-edge sm:p-7'
  const words = (name: string, text: string) => <span className="relative block"><span className="display flex items-center gap-3 text-5xl">{name}<span aria-hidden className="font-sans text-2xl text-dim transition-transform group-hover:translate-x-1">→</span></span><span className="mt-2 block max-w-md text-lg text-dim">{text}</span></span>
  const light = (glow: GlowKind, place: string) => <Glow kind={glow} className={`glow absolute ${place}`} />
  return (
    <ul className="grid gap-4 lg:grid-cols-6">
      {tiles.map((t) => (
        <li key={t.to} className={t.size}>
          <a href={`#${t.to}`} className={shell}>
            {t.to === 'dashboard' ? (
              <span aria-hidden className="absolute inset-x-0 top-0 mx-auto flex aspect-square w-full max-w-[33rem] items-center justify-center lg:-top-8">
                {light(t.glow, t.place)}
                {days >= 0 && <b className="numeral relative text-[clamp(7rem,28vw,12rem)]">{days}</b>}
              </span>
            ) : light(t.glow, t.place)}
            {words(t.name, t.text)}
          </a>
        </li>
      ))}
      <li className="lg:col-span-6">
        <button type="button" onClick={() => ask()} className={shell}>{light('talk', '-top-4 right-0 w-80')}{words('Ask', 'Ask about anything on your ballot. Answers list their sources.')}</button>
      </li>
    </ul>
  )
}

/** A ballot fills in, then drops into the box as the page scrolls. It rests half in for people who prefer less motion. */
function BallotDrop() {
  const track = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = track.current!
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    const draw = () => {
      frame = 0
      const pinned = el.firstElementChild as HTMLElement
      const p = (parseFloat(getComputedStyle(pinned).top) - el.getBoundingClientRect().top) / (el.offsetHeight - pinned.offsetHeight)
      el.style.setProperty('--p', String(still.matches ? 0.55 : Math.min(1, Math.max(0, p))))
    }
    const queue = () => { frame ||= requestAnimationFrame(draw) }
    draw()
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    still.addEventListener('change', queue)
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', queue); window.removeEventListener('resize', queue); still.removeEventListener('change', queue) }
  }, [])
  const rows = ['My dates', 'My races', 'My measures']
  return (
    <div ref={track} aria-hidden className="motion-safe:h-[190dvh] motion-safe:lg:h-[230dvh]">
      <div className="top-[var(--top)] flex h-[calc(100dvh-var(--top))] items-center justify-center py-4 motion-safe:sticky">
        <Glow kind="dome" className="absolute top-1/2 left-1/2 w-[min(135%,50rem)] -translate-x-[46%] -translate-y-[46%]" />
        <svg viewBox="0 0 600 720" className="relative h-full max-h-[780px] w-full overflow-visible">
          <defs>
            <clipPath id="slot"><rect x="0" y="-400" width="600" height="894" /></clipPath>
            <linearGradient id="foil" x1="0" x2="1">{['#ff4352', '#ff8a8a', '#fff1f0', '#cfdcff', '#7d9dff', '#4a74ff'].map((c, i) => <stop key={c} offset={i / 5} stopColor={c} />)}</linearGradient>
            <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#262c3b" /><stop offset="1" stopColor="#0c0e15" /></linearGradient>
            <linearGradient id="beam" x1="0" y1="1" x2="0" y2="0"><stop stopColor="#a9c0ff" stopOpacity=".5" /><stop offset="1" stopColor="#a9c0ff" stopOpacity="0" /></linearGradient>
            <filter id="blur" x="-50%" y="-300%" width="200%" height="700%"><feGaussianBlur stdDeviation="16" /></filter>
          </defs>
          <path d="M120 440h360l70 90H50z" fill="#1b202c" stroke="#ffffff40" />
          <path className="slot-light" d="M118 494h364l70-300H48z" fill="url(#beam)" />
          <path d="M118 486h364l10 16H108z" fill="#000" />
          <g clipPath="url(#slot)">
            <g className="drop">
              <rect x="140" y="40" width="320" height="420" rx="16" fill="#f3f5fa" />
              <rect x="140" y="40" width="320" height="420" rx="16" fill="none" stroke="url(#foil)" strokeWidth="3" />
              {Array.from({ length: 10 }, (_, i) => <rect key={i} x={163 + i * 28.600} y="62" width="14" height="6" rx="1" fill="#07080d" />)}
              <text x="162" y="128" fontSize="46" fontFamily="Instrument Serif, Georgia, serif" letterSpacing="-1" fill="#07080d">Sample ballot</text>
              {rows.map((r, i) => (
                <g key={r} transform={`translate(140 ${158 + i * 94})`}>
                  <path d="M22 0h276" stroke="#07080d33" />
                  <ellipse cx="50" cy="47" rx="26" ry="15" fill="none" stroke="#07080d" strokeWidth="2.500" />
                  <ellipse cx="50" cy="47" rx="26" ry="15" fill="#07080d" style={{ opacity: `clamp(0, (var(--p) - ${0.04 + i * 0.09}) * 30, 1)` }} />
                  <text x="96" y="57" fontSize="28" fontWeight="500" letterSpacing="-.8" fill="#07080d">{r}</text>
                </g>
              ))}
            </g>
          </g>
          <g className="slot-light"><path d="M108 498h384" stroke="url(#foil)" strokeWidth="26" filter="url(#blur)" /></g>
          <path d="M108 498h384" stroke="url(#foil)" strokeWidth="5" strokeLinecap="round" />
          <path d="M50 530l58-32h384l58 32z" fill="#1b202c" />
          <rect x="50" y="530" width="500" height="182" rx="18" fill="url(#glass)" stroke="#ffffff40" />
          <g className="stuck"><svg x="222" y="536" width="166" height="166" viewBox="0 0 106 106"><Sticker symbol="voted" text="EVERY VOTE COUNTS" /></svg></g>
        </svg>
      </div>
    </div>
  )
}
