import { useEffect, useRef, useState } from 'react'
import { AddressForm } from '../components/AddressForm'
import { BallotArt } from '../components/BallotArt'
import { BallotSheet } from '../components/BallotSheet'
import { Glow } from '../components/Glow'
import { Sources } from '../components/Source'
import { Sticker } from '../components/Sticker'
import { Button, Notice, OutLink, PageTitle, TextLink } from '../components/ui'
import { COVERAGE } from '../data'
import { useAppData, usePlace } from '../data/AppData'
import { SITE_SOURCES, UNSURE_WARDS } from '../data/us/sites'
import { canLookUp } from '../lib/civic'
import { daysUntil, fullDate } from '../lib/dates'
import { myDates } from '../lib/mine'
import { ballotItems } from '../lib/quick'
import { go } from '../lib/router'
import { ExampleBallot } from '../pages/StateRules'
import { FIND, Lookup, SiteMap, directions, useSites, type SiteRow } from '../pages/VotingMap'
import { AppPage } from './AppShell'
import { Sheet } from './Sheet'

/** The first screen: a ballot drops into the box, then we ask where the person votes. */
export function Welcome() {
  const { ballot } = useAppData()
  return (
    <div className="flex min-h-full flex-col overflow-x-clip px-5 pt-4 pb-7">
      <div aria-hidden className="vote relative flex min-h-56 flex-1 items-center justify-center">
        <Glow kind="dome" className="absolute top-1/2 left-1/2 w-[30rem] max-w-none -translate-x-1/2 -translate-y-1/2" />
        <BallotArt className="relative h-[min(42dvh,22rem)] w-full overflow-visible" />
      </div>
      <h1 tabIndex={-1} className="display relative mt-5 text-[3.6rem]">{ballot ? 'Change location' : 'Know your ballot.'}</h1>
      <p className="relative mt-3 mb-5 text-lg text-dim">Your dates, races, and measures in plain English. No one telling you how to vote.</p>
      <div className="relative"><AddressForm onFound={() => go('ballot')} /></div>
    </div>
  )
}

/** One big thing to do next, the ballot, then quick actions. */
export function AppBallot() {
  const b = usePlace()
  const { user } = useAppData()
  const next = myDates(b)[0]
  const items = b.election ? ballotItems(b) : []
  const marked = items.filter((i) => user.ballot[i.id] && user.ballot[i.id] !== 'undecided').length
  return (
    <AppPage>
      <h1 tabIndex={-1} className="sr-only">My ballot</h1>
      {next && (
        <a href="#dashboard" className="rounded-box foil-edge flex items-center gap-4 border border-line bg-raised px-5 py-4">
          <span className="numeral text-7xl">{daysUntil(next.day)}</span>
          <span className="min-w-0"><span className="block text-base text-dim">{daysUntil(next.day) === 1 ? 'day until' : 'days until'}</span><span className="block text-xl leading-tight font-semibold">{next.title}</span><span className="block font-mono text-sm text-dim">{fullDate(next.day)}</span></span>
          <span aria-hidden className="ml-auto text-2xl text-dim">›</span>
        </a>
      )}
      <BallotSheet />
      {b.election && (
        <section className="rounded-box border border-line bg-panel">
          <a href="#quick" className="block p-5">
            <span className="flex items-center justify-between gap-4 text-xl font-semibold"><span>Fill it in, one card at a time</span><span aria-hidden className="text-2xl text-dim">›</span></span>
            <span aria-hidden className="mt-3 flex gap-1.5">{items.map((i, n) => <span key={i.id} className={`h-3 flex-1 rounded-[50%] border border-edge ${n < marked ? 'bg-ink' : ''}`} />)}</span>
            <span className="mt-2 block text-dim">{marked} of {items.length} marked. Your notes stay private.</span>
          </a>
          <Row to="notes" name="Copy my notes" /><Row to="offices" name="What each office does" />
        </section>
      )}
      {b.also_in.length > 0 && <Notice title="This ZIP code crosses a state line">Part of {b.place.zip} is in {b.also_in.join(' and ')}. This page shows {b.rules.name}. If you live on the other side, enter a nearby ZIP code there.</Notice>}
      {!b.election && <>
        <Notice title="What is not here yet"><p>We don’t have a full local ballot for {b.local?.city || b.place.zip}. No free source covers every town, and we leave out anything that two sources don’t agree on.</p><p className="mt-2"><OutLink url={b.rules.office_url}>Check the official {b.rules.name} election site</OutLink></p></Notice>
        <Notice title="Want to see a full ballot?"><p>{COVERAGE.place} has every race and question for its {COVERAGE.year} city election. Opening it changes your location.</p><div className="mt-3"><ExampleBallot /></div></Notice>
      </>}
    </AppPage>
  )
}

function Row({ to, name, text }: { to: string; name: string; text?: string }) {
  return <a href={`#${to}`} className="flex min-h-14 items-center justify-between gap-4 border-t border-line px-5 py-3 -outline-offset-3 first:border-t-0"><span><span className="block text-lg leading-tight font-medium">{name}</span>{text && <span className="block text-base leading-snug text-dim">{text}</span>}</span><span aria-hidden className="text-2xl text-dim">›</span></a>
}

export function More() {
  const { ballot: b } = useAppData()
  const groups: [string, [string, string, string?][]][] = [
    ['Your vote', [['candidates', 'Candidates', 'Who is running, and who holds office now'], ['dashboard', 'Dates', 'Deadlines and state rules'], ['guide', 'How to vote', 'A plan with steps'], ['impact', 'How could this affect me?', 'Optional and private']]],
    ['Look it up', [['words', 'Word list', 'Election words in plain English'], ...(b?.election ? [['offices', 'What each office does'] as [string, string]] : [])]],
    ['You', [['home', 'Change location'], ['account', 'Your data', 'See it or delete it']]],
  ]
  return (
    <AppPage>
      <PageTitle sticker={<Sticker symbol="voted" text="EVERY VOTE COUNTS" />}>More</PageTitle>
      {groups.map(([name, rows]) => <section key={name}><h2 className="mb-2 px-1 text-lg text-dim">{name}</h2><div className="rounded-box border border-line bg-panel">{rows.map(([to, title, text]) => <Row key={to} to={to} name={title} text={text} />)}</div></section>)}
      <p className="px-1 text-base text-dim">PoLiteracy is nonpartisan. It shows what is on your ballot, never how to vote. Facts were checked on December 29 and 30, 2026, and things can change. Confirm dates and rules with your election office or at <OutLink url="https://vote.gov/">vote.gov</OutLink>.</p>
    </AppPage>
  )
}

const Where = ({ s }: { s: SiteRow }) => <><p className="text-base text-dim">{s.address}</p>{s.hours && <p className="text-base">{s.hours}</p>}<p className="mt-1 text-base font-medium">{s.kind}{s.far !== null && `, about ${s.far < 10 ? s.far.toFixed(1) : Math.round(s.far)} miles away`}</p></>

/** The map fills the screen. Swipe the cards or tap a pin, and each follows the other. */
export function AppMap() {
  const b = usePlace()
  const { sites, point, chicago, found, setFound, state } = useSites()
  const near = sites.slice(0, 12)
  const pins = near.flatMap((s, i) => (s.point ? [{ key: s.key, label: String(i + 1), name: s.name, point: s.point }] : []))
  const [picked, setPicked] = useState<string | null>(null)
  const [open, setOpen] = useState<'list' | 'address' | null>(null)
  const strip = useRef<HTMLUListElement>(null)
  const wait = useRef(0)
  useEffect(() => () => clearTimeout(wait.current), [])
  const pick = (key: string) => {
    setPicked(key)
    const card = strip.current?.children[near.findIndex((s) => s.key === key)] as HTMLElement | undefined
    if (card) strip.current!.scrollTo({ left: card.offsetLeft - (strip.current!.clientWidth - card.clientWidth) / 2, behavior: 'smooth' })
  }
  const settle = () => {
    clearTimeout(wait.current)
    wait.current = window.setTimeout(() => {
      const el = strip.current
      if (!el) return
      const middle = el.scrollLeft + el.clientWidth / 2
      const at = [...el.children].findIndex((c) => { const x = c as HTMLElement; return x.offsetLeft <= middle && x.offsetLeft + x.clientWidth >= middle })
      if (at >= 0 && near[at].point && (picked || at > 0)) setPicked(near[at].key)
    }, 140)
  }
  return (
    <div className="relative h-full min-h-[26rem] overflow-hidden bg-panel">
      {point ? <SiteMap fill center={point} state={b.local!.fips.slice(0, 2)} home={b.local!.fips} zip={b.place.zip} pins={pins} chicago={chicago} picked={picked} onPick={pick} />
        : <div className="p-4 pt-24"><Notice title="We can’t place this ZIP code on the map">{b.place.zip} may be only for mailboxes. {chicago ? 'The list starts from downtown.' : 'Try the ZIP code where you live.'}</Notice></div>}
      <div className="absolute top-3 left-3 max-w-[72%] rounded-[18px] border border-line bg-void/90 px-4 py-2.5">
        <h1 tabIndex={-1} className="text-xl">{found ? 'Your voting places' : chicago ? 'Vote early near you' : 'Find your voting place'}</h1>
        <p className="text-sm text-dim">{chicago && !found ? 'Based on past lists. Check before you go.' : `${b.place.zip}, ${state}`}</p>
      </div>
      <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black via-black/80 to-transparent pt-10 pb-4">
        {near.length > 0 ? <>
          <ul ref={strip} aria-label={found ? 'Your voting places' : 'Closest places to vote early'} onScroll={settle} className="relative flex snap-x snap-mandatory gap-3 overflow-x-auto px-[9%] [scrollbar-width:none]">
            {near.map((s, i) => (
              <li key={s.key} className={`w-[82%] shrink-0 snap-center rounded-box border bg-panel p-4 ${picked === s.key ? 'border-ink' : 'border-line'}`}>
                <div className="flex gap-3"><span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-pill bg-ink font-semibold text-void">{i + 1}</span><div className="min-w-0"><h2 className="text-xl leading-tight">{s.name}</h2><Where s={s} /></div></div>
                <div className="mt-3 [&>a]:min-h-11 [&>a]:w-full"><OutLink button url={directions(`${s.name}, ${s.address}`)}>Directions<span className="sr-only"> to {s.name}</span></OutLink></div>
              </li>
            ))}
          </ul>
          <div className="mt-3 px-4"><Button tone="white" className="w-full" onClick={() => setOpen('list')}>{found ? 'See the list' : `All ${sites.length} places and Election Day`}</Button></div>
        </> : (
          <div className="mx-4 rounded-box border border-line bg-panel p-5">
            <h2 className="text-xl">Your place depends on your street address</h2>
            <p className="mt-2 mb-4 text-base text-dim">Most places are announced a few weeks before an election. We found no current list here that two sources agree on, so we show no pins.</p>
            {canLookUp && <Button className="mb-3 w-full" onClick={() => setOpen('address')}>Search by address</Button>}
            <div className="[&>a]:w-full"><OutLink button url={FIND}>Find my polling place</OutLink></div>
            <p className="mt-2 text-center"><OutLink url={b.rules.office_url}>Official {state} election site</OutLink></p>
          </div>
        )}
      </div>
      {open === 'address' && <Sheet title="Search by address" onClose={() => setOpen(null)}><Lookup onFound={(places) => { setFound(places); setOpen(null) }} /></Sheet>}
      {open === 'list' && (
        <Sheet title="Places to vote" onClose={() => setOpen(null)}>
          {canLookUp && <Button onClick={() => setOpen('address')}>Search by address</Button>}
          <div className="rounded-box border border-line bg-raised p-4"><h3 className="text-xl">On Election Day</h3><p className="mt-1 mb-3 text-dim">Your place depends on your street address, and it can change.</p><OutLink button url={b.election?.lookup_url ?? FIND}>Look up my polling place</OutLink></div>
          <h3 className="text-xl">{found ? 'Places for your address' : 'Early voting, closest first'}</h3>
          {!found && <><p className="text-dim">These were on both the 2023 city list and the October 2026 list. The February 2027 list is not out yet. Distances are straight lines, and pins are estimates. Wards {UNSURE_WARDS.join(' and ')} are left out because the lists disagree.</p>
          <Sources urls={SITE_SOURCES.map((s) => s.url)} /></>}
          <ol className="border-t border-line">{sites.map((s) => <li key={s.key} className="border-b border-line py-3"><h4 className="text-lg font-semibold">{s.name}</h4><Where s={s} /><OutLink url={directions(`${s.name}, ${s.address}`)}>Directions<span className="sr-only"> to {s.name}</span></OutLink></li>)}</ol>
          <p><TextLink to="guide">Make a voting plan</TextLink></p>
        </Sheet>
      )}
    </div>
  )
}
