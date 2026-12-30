import { useId, useRef, useState, type ReactNode } from 'react'
import { otherMeasures } from '../data/place'
import { usePlace } from '../data/AppData'
import { PARTY } from '../data/us/congress'
import { daysUntil, fullDate, shortDate } from '../lib/dates'
import { myDates, myRaces } from '../lib/mine'
import { Sheet } from '../app/Sheet'
import { APP } from '../lib/format'
import { Sources } from './Source'
import { WardPicker } from './WardPicker'
import { LinkButton, OutLink, TextLink } from './ui'

function Oval({ on }: { on: boolean }) {
  return <span aria-hidden className={`h-4 w-7 sm:h-5 sm:w-9 shrink-0 rounded-[50%] border-2 border-ink transition-colors ${on ? 'bg-ink' : 'bg-panel'}`} />
}

/** One line on the ballot. Opening it fills in the oval and shows the details. */
function DropRow({ title, side, children }: { title: string; side: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <details onToggle={(e) => setOpen(e.currentTarget.open)} className="border-b border-line last:border-b-0">
      <summary className="flex min-h-16 list-none items-center gap-4 px-4 py-3 -outline-offset-4 hover:bg-hover sm:px-6 [&::-webkit-details-marker]:hidden">
        <Oval on={open} />
        <span className="min-w-0 flex-1 text-xl leading-tight font-medium">{title}</span>
        <span className="shrink-0 text-right font-mono text-sm text-dim">{side}</span>
        <span aria-hidden className={`text-2xl leading-none transition-transform ${open ? 'rotate-45' : ''}`}>+</span>
      </summary>
      <div className="space-y-3 border-t border-line bg-panel px-4 py-5 text-lg sm:pr-6 sm:pl-19">{children}</div>
    </details>
  )
}
/** In the phone app, a line opens a panel instead of pushing the ballot down. */
function SheetRow({ title, side, children }: { title: string; side: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border-b border-line last:border-b-0">
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} className="flex min-h-15 w-full items-center gap-3 px-4 py-2.5 text-left -outline-offset-4">
        <Oval on={open} /><span className="min-w-0 flex-1 text-lg leading-tight font-medium">{title}</span><span className="max-w-24 shrink-0 text-right font-mono text-sm leading-tight text-dim">{side}</span><span aria-hidden className="text-2xl leading-none text-dim">›</span>
      </button>
      {open && <Sheet paper title={title} onClose={() => setOpen(false)}>{children}</Sheet>}
    </div>
  )
}
const Row = APP ? SheetRow : DropRow
const Empty = ({ children }: { children: ReactNode }) => <div className="space-y-4 p-6 text-lg">{children}</div>
const count = (n: number, one: string, many = `${one}s`) => (n === 1 ? `1 ${one}` : `${n} ${many}`)

/** The ballot itself. Four ovals choose what the sheet shows, and every line opens. */
export function BallotSheet() {
  const b = usePlace()
  const id = useId()
  const [active, setActive] = useState(0)
  const ovals = useRef<(HTMLButtonElement | null)[]>([])
  const dates = myDates(b)
  const races = myRaces(b)
  const local = b.local
  const officials = local?.officials ?? []
  const where = local?.city || b.place.city
  const tabs: { name: string; side: string; body: ReactNode }[] = [
    { name: 'Dates', side: dates[0] ? `Next: ${shortDate(dates[0].day)}` : 'None set', body: dates.map((d) => (
      <Row key={d.day + d.title} title={d.title} side={daysUntil(d.day) === 0 ? 'Today' : count(daysUntil(d.day), 'day')}>
        <p className="font-semibold">{fullDate(d.day)}</p>
        {d.text && <p>{d.text}</p>}
        {d.to && <TextLink to={d.to}>{d.to === 'map' ? 'See places to vote early' : d.to === 'dashboard' ? 'See all dates and the countdown' : 'Read the question'}</TextLink>}
        <Sources urls={d.urls} />
      </Row>
    )) },
    { name: 'Candidates', side: count(races.length, 'race'), body: races.length ? races.map((r) => (
      <Row key={r.id} title={`${r.name}, ${r.area}`} side={r.people.length ? count(r.people.length, 'person', 'people') : r.by_ward ? 'Pick your ward' : 'No list yet'}>
        {r.by_ward && <WardPicker />}
        {r.people.length > 0 && (
          <ul className="border-y border-line">
            {r.people.map((p) => (
              <li key={p.name} className="flex flex-wrap items-baseline justify-between gap-x-6 border-b border-line py-2 last:border-b-0">
                <span className="font-semibold">{p.to ? <TextLink to={p.to}>{p.name}</TextLink> : p.name}</span><span className="text-base text-dim">{p.detail}</span>
              </li>
            ))}
          </ul>
        )}
        <p className="text-base">{r.note}</p>
        {r.compare && <LinkButton to={r.compare}>Compare side by side</LinkButton>}
        <Sources urls={r.urls} />
      </Row>
    )) : <Empty><p>No candidate lists for this ZIP code are out yet that two sources agree on. Lists usually come out one to three months before Election Day.</p><TextLink to="candidates">See who holds office now</TextLink></Empty> },
    { name: 'Measures', side: count(b.measures.length, 'question'), body: b.measures.length ? b.measures.map((m) => (
      <Row key={m.id} title={`Question ${m.letter}: ${m.title}`} side={shortDate(m.vote_day)}>
        {m.status && <p className="border-l-4 border-ink pl-4">{m.status}</p>}
        <p>{m.summary}</p>
        <p><b>YES:</b> {m.yes_effect}</p>
        <p><b>NO:</b> {m.no_effect}</p>
        <LinkButton to={m.id}>What it could change, and who it affects</LinkButton>
        <Sources urls={m.sources} />
      </Row>
    )) : <Empty><p>We found no statewide question set for {b.rules.name} in 2027 yet. Your town or county may add its own.</p>{otherMeasures(b).length > 0 && <TextLink to="measures">Read the questions other places will vote on</TextLink>}</Empty> },
    { name: 'My officials', side: count(officials.length + (local?.governor ? 1 : 0), 'person', 'people'), body: <>
      {officials.map((o) => (
        <Row key={o.id} title={o.name} side={o.office}>
          <p>{o.area}. {PARTY[o.party]}. {o.note || `In this office since ${o.since}.`}</p>
          {o.counted ? <p>Missed {o.missed ?? '?'}% of votes. See 12 key votes and other checks on the full page.</p> : <p>No votes in Congress to show yet.</p>}
          <LinkButton to={`official-${o.id}`}>See votes and integrity checks</LinkButton>
        </Row>
      ))}
      {local?.governor && <Row title={local.governor.name} side="Governor"><p>{b.rules.name}. {PARTY[local.governor.party]}. {local.governor.note}</p><Sources urls={local.governor.source_urls} /></Row>}
      {local && local.districts.length > 1 && <Empty><p>ZIP code {b.place.zip} touches {local.districts.length} House districts, so we show a member for each. Your street address decides which one is yours. <OutLink url="https://www.house.gov/representatives/find-your-representative">Look it up at house.gov</OutLink></p></Empty>}
      {local && !local.districts.length && <Empty><p>This ZIP code is not on the Census map, so it may be only for mailboxes. We can’t tell which House district it is in. <OutLink url="https://www.house.gov/representatives/find-your-representative">Look it up at house.gov</OutLink></p></Empty>}
    </> },
  ]
  const onKeyDown = (e: React.KeyboardEvent) => {
    const last = tabs.length - 1
    const to = { ArrowRight: active === last ? 0 : active + 1, ArrowLeft: active === 0 ? last : active - 1, Home: 0, End: last }[e.key]
    if (to === undefined) return
    e.preventDefault()
    setActive(to)
    ovals.current[to]?.focus()
  }
  return (
    <section aria-label="Your ballot at a glance" className="paper rounded-box relative shadow-[0_30px_120px_-30px_#4a74ff]">
      <div aria-hidden className="foil h-1.5" />
      <div aria-hidden className="timing-dark h-9 border-b border-line" />
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 px-4 pt-6 pb-5 sm:px-6">
        <div>
          <p className="display text-5xl sm:text-7xl">{APP ? 'My ballot' : 'Sample ballot'}</p>
          <p className="mt-2 text-lg">{where ? `${where}, ` : ''}{b.rules.name} {b.place.zip}{b.ward && `, Ward ${b.ward}`}</p>
        </div>
        {dates[0] && !APP && <p className="font-mono text-sm sm:text-right">Next vote or deadline<br /><b className="text-base font-semibold">{fullDate(dates[0].day)}</b></p>}
      </header>
      <div role="tablist" aria-label="Your ballot" onKeyDown={onKeyDown} className={`grid border-y border-ink ${APP ? 'grid-cols-4' : 'grid-cols-2 lg:grid-cols-4'}`}>
        {tabs.map((t, i) => (
          <button key={t.name} ref={(el) => { ovals.current[i] = el }} type="button" role="tab" id={`${id}-t${i}`} aria-selected={i === active} aria-controls={`${id}-p`} tabIndex={i === active ? 0 : -1} onClick={() => setActive(i)}
            className={`flex min-h-20 items-center border-line py-3 -outline-offset-4 ${APP ? 'px-1 not-last:border-r' : 'gap-2 px-3 text-left odd:border-r max-lg:nth-[-n+2]:border-b lg:not-last:border-r sm:gap-3 sm:px-6'} ${i === active ? 'bg-raised' : 'hover:bg-hover'}`}>
            {APP ? <span className="flex w-full flex-col items-center gap-2 text-center"><Oval on={i === active} /><span className="text-[clamp(11px,3.6vw,14px)] leading-tight font-semibold">{t.name}</span></span> : <><Oval on={i === active} />
            <span className="min-w-0"><span className="block text-lg leading-tight font-semibold sm:text-2xl">{t.name}</span><span className="block font-mono text-sm text-dim">{t.side}</span></span></>}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${id}-p`} aria-labelledby={`${id}-t${active}`} key={active} className="enter">{tabs[active].body}</div>
      <div aria-hidden className="timing-dark h-9 border-t border-line" />
    </section>
  )
}
