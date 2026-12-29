import { Glow } from '../components/Glow'
import { Page } from '../components/Shell'
import { SourceLink } from '../components/Source'
import { Sticker } from '../components/Sticker'
import { Tabs } from '../components/Tabs'
import { Card, LinkButton, Marquee, PageTitle, Tag, TextLink } from '../components/ui'
import { useBallot } from '../data/AppData'
import type { Election } from '../data/types'
import { daysUntil, fullDate, longDate, shortDate } from '../lib/dates'
import { ballotItems, isMeasure } from '../lib/quick'

function countdown(day: string) {
  const n = daysUntil(day)
  return n < 0 ? 'Passed' : n === 0 ? 'Today' : n === 1 ? '1 day left' : `${n} days left`
}

interface Step { title: string; day: string; label?: string; detail?: string }
function steps(e: Election): Step[] {
  const n = e.date_notes
  return [
    { title: 'Register to vote', day: e.registration_deadline, detail: n.registration_deadline },
    { title: 'Vote early in person', day: daysUntil(e.early_voting_start) > 0 ? e.early_voting_start : e.early_voting_end, label: `${shortDate(e.early_voting_start)} to ${shortDate(e.early_voting_end)}`, detail: n.early_voting_start },
    { title: 'Ask for a mail ballot', day: e.mail_request_deadline, detail: n.mail_request_deadline },
    { title: 'Return your mail ballot', day: e.mail_return_deadline, detail: n.mail_return_deadline },
    { title: 'Election Day', day: e.election_day, detail: n.election_day },
  ]
}

export function Dashboard() {
  const ballot = useBallot()
  const { election: next, upcoming, place, ward } = ballot
  const days = daysUntil(next.election_day)
  const list = steps(next)
  const near = list.reduce<number>((best, s, i) => (daysUntil(s.day) >= 0 && (best < 0 || s.day < list[best].day) ? i : best), -1)
  const items = ballotItems(ballot)
  const races = items.filter((i) => !isMeasure(i)).length
  const later = [...(next.runoff_day ? [{ name: 'Runoff election, if needed', election_day: next.runoff_day, note: 'If no one gets more than half the votes in a race, the top two meet again.', source_url: next.source_urls[0] }] : []), ...upcoming]
  return (
    <>
      <Marquee items={list.map((s) => `${s.title}: ${s.label ?? shortDate(s.day)}`)} />
      <Page>
        <PageTitle intro={<>{place.city}, {place.county}, {place.state}. {ward ? `Ward ${ward}.` : `ZIP code ${place.zip}.`} <TextLink to="home">Change location</TextLink></>} sticker={<Sticker symbol="calendar" text="SAVE THE DATE" />}>Your dates</PageTitle>

        <section aria-label="Countdown to Election Day" className="rounded-box foil-edge grid border border-line bg-panel shadow-lift lg:grid-cols-[auto_1fr]">
          <p className="relative flex items-end justify-center gap-4 overflow-clip border-line px-6 py-16 max-lg:border-b lg:border-r lg:px-16">
            <Glow kind="sun" className="absolute top-1/2 left-1/2 w-[33rem] max-w-none -translate-x-1/2 -translate-y-1/2" />
            <span className="numeral relative text-[clamp(9rem,18vw,14rem)]">{Math.max(days, 0)}</span>
            <span className="relative pb-3 text-2xl leading-none font-medium">{days === 1 ? 'day' : 'days'}<br />to go</span>
          </p>
          <div className="flex flex-col justify-between gap-6 p-6 lg:p-10">
            <div>
              <h2 className="display text-5xl sm:text-6xl">{longDate(next.election_day)}</h2>
              <p className="mt-3 text-lg text-dim">{days < 0 ? 'This election is over. ' : ''}{next.name}: {races} races and {items.length - races} citywide questions. {next.date_notes.election_day}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <LinkButton to="ballot">See your sample ballot</LinkButton>
              <LinkButton to="quick" tone="white">Only have a few minutes?</LinkButton>
            </div>
          </div>
        </section>

        <Tabs label="Your dates" tabs={[{ name: 'Deadlines', body: <section aria-label="Deadlines in order">
          <ol className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
            {list.map((s, i) => (
              <li key={s.title} className={`rounded-box flex flex-col border p-5 ${i === near ? 'border-red bg-raised' : 'border-line bg-panel'}`}>
                <span><Tag tone={i === near ? 'red' : 'white'}>{i === near ? `Next: ${countdown(s.day).replace(' left', '')}` : countdown(s.day)}</Tag></span>
                <p className="mt-6 text-3xl leading-none font-medium tracking-tight">{s.label ?? shortDate(s.day)}</p>
                <h3 className="mt-3 text-lg leading-tight">{s.title}</h3>
                <p className="mt-2 text-base text-dim">{s.detail}</p>
              </li>
            ))}
          </ol>
          <div className="mt-3 flex flex-col items-start">{next.source_urls.map((u) => <SourceLink key={u} url={u} />)}</div>
        </section> }, { name: 'Where to vote', body: <section aria-label="Where to vote">
          <div className="grid gap-4 md:grid-cols-2">
            {next.polling_places.map((p) => (
              <Card key={p.name} className="p-6">
                <Tag>{p.kind}</Tag>
                <h3 className="mt-4 text-2xl">{p.name}</h3>
                <p className="mt-2 text-lg">{p.address}</p>
                <p className="font-medium">{p.hours}</p>
                <p className="mt-2 text-dim">{p.note}</p>
              </Card>
            ))}
          </div>
          <SourceLink url={next.lookup_url} />
        </section> }, { name: 'All elections', body: <section aria-label="All elections">
          <ol className="rounded-box border border-line bg-panel">
            <li className="grid items-center gap-4 border-b border-line p-6 md:grid-cols-[1fr_auto]"><div><h3 className="text-2xl">{next.name}</h3><p className="font-mono text-base">{fullDate(next.election_day)}</p><p className="mt-2 text-dim">{next.note}</p></div><LinkButton to="ballot">See the ballot</LinkButton></li>
            {later.map((e) => <li key={e.name} className="grid items-center gap-4 border-b border-line p-6 last:border-b-0 md:grid-cols-[1fr_auto]"><div><h3 className="text-2xl">{e.name}</h3><p className="font-mono text-base">{fullDate(e.election_day)}</p><p className="mt-2 text-dim">{e.note}</p><SourceLink url={e.source_url} /></div><Tag>{countdown(e.election_day)}</Tag></li>)}
          </ol>
        </section> }]} />

        <section aria-label="How to vote" className="rounded-box grid items-center gap-5 border border-line bg-raised p-6 sm:p-8 md:grid-cols-[1fr_auto]">
          <div><h2 className="text-3xl">Not sure how voting works?</h2><p className="mt-2 text-lg text-dim">Pick mail, early, or Election Day. Get your own list of steps, with extra help if it is your first time.</p></div>
          <LinkButton to="guide">Make my plan</LinkButton>
        </section>
      </Page>
    </>
  )
}
