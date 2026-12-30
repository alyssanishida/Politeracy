import { useMemo, useState } from 'react'
import { Monogram, candidateLine } from '../components/Bits'
import { WardPicker } from '../components/WardPicker'
import { Page } from '../components/Shell'
import { SourceLink, Sources } from '../components/Source'
import { Sticker } from '../components/Sticker'
import { Tabs } from '../components/Tabs'
import { Button, Card, LinkButton, Notice, OutLink, PageTitle, SpectrumBar, TextLink, type Mark } from '../components/ui'
import { CandidateChecks } from '../components/Integrity'
import { useAppData, useBallot, usePlace } from '../data/AppData'
import { PARTY } from '../data/us/congress'
import type { Candidate, Funding } from '../data/types'
import { useAsk } from '../lib/ask'
import { fullDate } from '../lib/dates'
import { APP } from '../lib/format'
import { myRaces } from '../lib/mine'

const BALLOT_STATUS = 'https://www.nbcchicago.com/news/local/whos-in-and-whos-out-in-chicagos-mayoral-race-here-are-the-latest-rulings/4032551/'
const money = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

function useRace(officeId: string) {
  const { candidates, offices } = useBallot()
  return {
    office: offices.find((o) => o.id === officeId),
    running: candidates.filter((c) => c.office_id === officeId).sort((a, b) => a.ballot_order - b.ballot_order),
  }
}

export function Candidates() {
  const b = usePlace()
  const offices = b.offices.filter((o) => o.election_id)
  const coming = myRaces(b).filter((r) => !offices.some((o) => o.id === r.id))
  return (
    <Page>
      <PageTitle intro="People running, in ballot order or by last name. Then the people elected to represent you, with their votes and integrity checks." sticker={<Sticker plain symbol="people" text="MEET EVERY CANDIDATE" />}>Candidates</PageTitle>
      {offices.length > 0 && <Tabs label="Races" tabs={offices.map((o) => ({ name: o.name, body: <RaceGroup officeId={o.id} /> }))} />}
      <section>
        <h2 className="display text-5xl">{offices.length ? 'Other races coming up' : 'Races coming up'}</h2>
        {coming.length ? (
          <ul className="mt-5 grid gap-4 md:grid-cols-2">
            {coming.map((r) => (
              <Card as="li" key={r.id} className="flex flex-col p-6">
                <h3 className="text-3xl">{r.name}</h3><p className="mt-1 text-dim">{r.area}</p>
                {r.people.length > 0 && <ul className="mt-4 border-t border-line">{r.people.map((p) => <li key={p.name} className="border-b border-line py-2.5 text-lg"><b className="font-semibold">{p.to ? <TextLink to={p.to}>{p.name}</TextLink> : p.name}</b>{p.detail && <span className="text-dim">. {p.detail}</span>}</li>)}</ul>}
                <p className="mt-4 mb-3">{r.note}</p>
                <div className="mt-auto"><Sources urls={r.urls} /></div>
              </Card>
            ))}
          </ul>
        ) : <div className="mt-5"><Notice title={offices.length ? 'No other races yet' : 'No lists yet'}>We found no other 2027 race for this ZIP code with names that two sources agree on. Small towns often post their lists only on their own sites. <OutLink url={b.rules.office_url}>Check the official {b.rules.name} election site</OutLink></Notice></div>}
      </section>
      <section>
        <h2 className="display text-5xl">Your officials</h2>
        <ul className={APP ? 'rounded-box mt-4 border border-line bg-panel' : 'mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3'}>
          {b.local?.officials.map((o) => APP ? <PersonRow key={o.id} to={`official-${o.id}`} name={o.name} line={`${o.office}, ${o.area}. ${PARTY[o.party]}`} /> : (
            <Card as="li" key={o.id} className="flex flex-col items-start p-6">
              <div className="flex items-center gap-4"><Monogram name={o.name} className="h-20 w-20 text-4xl" /><div><h3 className="text-2xl">{o.name}</h3><p className="text-dim">{o.office}, {o.area}</p></div></div>
              <p className="mt-4 mb-5">{PARTY[o.party]}. {o.note || `In this office since ${o.since}.`}</p>
              <LinkButton to={`official-${o.id}`} className="mt-auto">Votes and checks<span className="sr-only"> for {o.name}</span></LinkButton>
            </Card>
          ))}
          {b.local?.governor && <Card as="li" className={`flex flex-col items-start ${APP ? 'border-0 bg-transparent p-4 shadow-none' : 'p-6'}`}><div className="flex items-center gap-4"><Monogram name={b.local.governor.name} className="h-20 w-20 text-4xl" /><div><h3 className="text-2xl">{b.local.governor.name}</h3><p className="text-dim">Governor, {b.rules.name}</p></div></div><p className="mt-4 mb-3">{PARTY[b.local.governor.party]}. {b.local.governor.note}</p><div className="mt-auto"><Sources urls={b.local.governor.source_urls} /></div></Card>}
        </ul>
      </section>
    </Page>
  )
}

/** One person on one line, for the phone app. Everyone gets the same row. */
function PersonRow({ to, name, line }: { to: string; name: string; line: string }) {
  return <li className="border-b border-line last:border-b-0"><a href={`#${to}`} className="flex items-center gap-4 p-4 -outline-offset-3"><Monogram name={name} className="h-14 w-14 text-2xl" /><span className="min-w-0 flex-1"><span className="block text-xl leading-tight font-medium">{name}</span><span className="block text-base leading-snug text-dim">{line}</span></span><span aria-hidden className="text-2xl text-dim">›</span></a></li>
}

function RaceGroup({ officeId }: { officeId: string }) {
  const { office, running } = useRace(officeId)
  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h2 className="display text-5xl">{office!.name}</h2><p className="mt-1 text-lg">{office!.area}</p></div>
        {running.length > 1 && running.some((c) => c.background) && <LinkButton to={`compare-${officeId}`} tone="white">Compare side by side</LinkButton>}
      </div>
      {office!.by_ward && <div className="rounded-box mt-5 max-w-xl border border-line bg-raised"><WardPicker /></div>}
      <ul className={APP ? 'rounded-box mt-4 border border-line bg-panel' : 'mt-5 grid gap-6 md:grid-cols-2'}>
        {running.map((c) => APP ? <PersonRow key={c.id} to={`candidate-${c.id}`} name={c.name} line={[c.occupation, c.incumbent && 'Holds this office now'].filter(Boolean).join('. ') || candidateLine(c)} /> : (
          <Card as="li" key={c.id} className="flex flex-col gap-5 p-5 sm:flex-row">
            <Monogram name={c.name} className="h-32 w-32 text-6xl" />
            <div className="flex flex-col items-start">
              <h3 className="text-3xl">{c.name}</h3>
              {c.occupation && <p className="mt-1 font-medium">{c.occupation}</p>}
              <p className="mt-1 mb-4">{candidateLine(c)}</p>
              <LinkButton to={`candidate-${c.id}`} className="mt-auto">See profile<span className="sr-only"> of {c.name}</span></LinkButton>
            </div>
          </Card>
        ))}
      </ul>
    </section>
  )
}

function FundingSummary({ funding: f }: { funding: Funding | null }) {
  if (!f) return <p className="text-lg">We found no figure for this campaign in the reports we use. We leave it blank instead of guessing.</p>
  return (
    <div>
      <p className="numeral text-6xl sm:text-8xl">{money(f.cash)}</p>
      <p className="mt-5 text-lg text-dim">Money left to spend as of {fullDate(f.as_of)}. It does not show who gave it, or how much was already spent.</p>
      <Sources urls={[f.source_url, ...(f.also ?? [])]} />
    </div>
  )
}

export function CandidateProfile({ id }: { id: string }) {
  const { candidates, offices, issues, positions, key_votes, ratings, local } = useBallot()
  const { user } = useAppData()
  const ask = useAsk()
  const c = candidates.find((x) => x.id === id)
  if (!c) return <Page><PageTitle>Candidate not found</PageTitle><LinkButton to="candidates">See all candidates</LinkButton></Page>
  const office = offices.find((o) => o.id === c.office_id)!
  const votes = key_votes.filter((v) => v.candidate_id === c.id)
  const rated = ratings.filter((r) => r.candidate_id === c.id)
  const sorted = [...issues].sort((a, b) => a.sort_order - b.sort_order)
  const stated = sorted.filter((i) => positions.some((p) => p.candidate_id === c.id && p.issue_id === i.id))
  const unknown = sorted.filter((i) => !stated.includes(i))
  return (
    <Page>
      <header className="grid border border-line rounded-box bg-panel shadow-lift md:grid-cols-[auto_1fr]">
        <Monogram name={c.name} className={APP ? 'mt-5 ml-5 h-20 w-20 text-4xl' : "h-52 w-full border-0 border-b text-[8rem] leading-none md:h-full md:min-h-80 md:w-80 md:border-r md:border-b-0 md:text-[10rem]"} />
        <div className="flex flex-col gap-5 p-5 sm:p-8">
          <div>
            <h1 tabIndex={-1} className="display text-[clamp(2.6rem,6.5vw,5rem)]">{c.name}</h1>
            <p className="mt-3 text-xl font-medium">Running for {office.name}, {office.area}</p>
          </div>
          <dl className={`grid gap-x-6 gap-y-2 ${APP ? 'grid-cols-[auto_1fr]' : 'sm:grid-cols-[auto_1fr]'}`}>
            <dt className="font-semibold">Party</dt><dd>{c.party}</dd>
            <dt className="font-semibold">Job</dt><dd>{c.occupation || 'Not in the app yet'}</dd>
            <dt className="font-semibold">In this office now?</dt><dd>{c.incumbent ? 'Yes' : 'No'}</dd>
          </dl>
          <div className="mt-auto flex flex-wrap gap-4">
            {c.background && candidates.filter((x) => x.office_id === c.office_id).length > 1 && <LinkButton to={`compare-${office.id}`}>Compare in this race</LinkButton>}
            <Button tone="white" onClick={() => ask(`What has ${c.name} said about police?`)}>Ask about {c.name}</Button>
          </div>
        </div>
      </header>

      {c.status && <Notice title="Ballot status">{c.status} <SourceLink url={BALLOT_STATUS} /></Notice>}
      {!c.background ? <Notice title="No full profile yet"><p>{c.name} is on the official candidate list. We have not checked a background, positions, or money for this race, so we leave them out.</p><SourceLink url={c.source_url} /></Notice> : <Tabs label={`About ${c.name}`} tabs={[
        { name: 'Background', body: <div className="grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="text-3xl">Background and experience</h2>
          <p className="mt-3 text-lg">{c.background}</p>
          <Sources urls={[c.source_url, ...c.also]} />
          <ul className="mt-4 border-t border-line">
            {c.experience.map((e) => <li key={e.role} className="grid grid-cols-[8.5rem_1fr] gap-3 border-b border-line py-3"><span className="font-mono text-sm font-medium leading-6">{e.years}</span><span>{e.role}</span></li>)}
          </ul>
        </section>
        <section>
          {c.record.length > 0 && <><h2 className="text-3xl">On the record</h2><ul className="mt-3 mb-8">{c.record.map((x) => <li key={x.text} className="border-b border-line py-3"><p className="text-lg">{x.text}</p><Sources urls={[x.source_url, ...(x.also ?? [])]} /></li>)}</ul></>}
          <h2 className="text-3xl">Official links</h2>
          <ul className="mt-3 space-y-2">
            <li>{c.website ? <OutLink url={c.website}>Campaign website</OutLink> : 'We found no campaign site in our sources.'}</li>
          </ul>
        </section>
      </div> },
        { name: 'Issues', body: <section>
        <h2 className="display text-5xl">Where {c.name} stands</h2>
        <p className="mt-2 max-w-2xl">The solid marker shows how much the candidate agrees with each statement, from 1 to 10. Written answers and news reports are turned into numbers the same way for everyone.{Object.keys(user.quiz).length > 0 && ' The outlined marker is your quiz answer.'}</p>
        <div className="mt-5 grid gap-6 lg:grid-cols-2">
          {stated.map((i) => {
            const p = positions.find((x) => x.candidate_id === c.id && x.issue_id === i.id)!
            const marks: Mark[] = [{ label: c.name, value: p.spectrum_value }]
            if (user.quiz[i.id]) marks.push({ label: 'You', value: user.quiz[i.id], you: true })
            return (
              <article key={i.id} className="flex flex-col border border-line rounded-box bg-panel p-5">
                <h3 className="text-2xl">{i.name}</h3>
                <p className="mt-2 text-lg">{p.summary}</p>
                <p className="mt-4 mb-1 text-base font-medium">“{i.statement}”</p>
                <div className="mt-auto"><SpectrumBar marks={marks} />{!p.also.length && <p className="mt-2 text-base text-dim">The campaign’s own written answer.</p>}<Sources urls={[p.source_url, ...p.also]} /></div>
              </article>
            )
          })}
        </div>
        {unknown.length > 0 && <div className="mt-6"><Notice title="No public position found">{unknown.map((i) => i.name).join(', ')}. We leave these blank instead of guessing.</Notice></div>}
      </section> },
        ...(votes.length || rated.length ? [{ name: 'Votes and ratings', body: <><section>
        <h2 className="display text-5xl">Words and votes</h2>
        {votes.length === 0
          ? <p className="mt-3 text-lg">{c.name} has not held this office, so there are no votes to show.</p>
          : <>
              <p className="mt-2 max-w-2xl text-lg">What {c.name} says now, next to how {c.name} voted. We don’t judge whether they match. You can read both and decide.</p>
              <ul className="mt-5 border border-line rounded-box bg-panel">
                {votes.map((v) => {
                  const said = positions.find((p) => p.candidate_id === c.id && p.issue_id === v.issue_id)
                  return (
                    <li key={v.id} className="border-b border-line last:border-b-0">
                      <h3 className="border-b border-line bg-raised px-5 py-2 text-lg">{issues.find((i) => i.id === v.issue_id)?.name ?? v.title}</h3>
                      <div className="grid md:grid-cols-2">
                        <div className="border-line p-5 max-md:border-b md:border-r"><p className="font-semibold">Says</p>{said ? <><p className="mt-1 text-lg">{said.summary}</p><SourceLink url={said.source_url} /></> : <p className="mt-1">No public position found.</p>}</div>
                        <div className="p-5"><p className="font-semibold">Voted {v.vote}</p><p className="mt-1 text-lg">{v.title}. {v.what}</p><p className="mt-1 text-base"><b>{v.outcome}</b> on {fullDate(v.voted_on)}</p><SourceLink url={v.source_url} /></div>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </>}
      </section>
<section>
        <h2 className="display text-5xl">Group ratings</h2>
        {rated.length === 0
          ? <p className="mt-3 max-w-2xl text-lg">No group ratings found. Groups mostly rate people who already hold an office, based on their votes.</p>
          : <>
              <p className="mt-2 max-w-2xl text-lg">Interest groups score officeholders on how often they side with the group. Each group has a point of view. A high score means agreement with that group, not a better job.</p>
              <ul className="mt-5 grid gap-5 md:grid-cols-2">
                {rated.map((r) => (
                  <li key={r.id} className="flex gap-5 border border-line rounded-box bg-panel p-5">
                    <p className="numeral w-24 shrink-0 text-6xl">{r.score}<span className="text-2xl">%</span></p>
                    <div><h3 className="text-xl">{r.group_name}</h3><p className="mt-1"><b>Wants:</b> {r.group_wants.toLowerCase()}.</p><p className="text-base">{r.year} rating</p><SourceLink url={r.source_url} /></div>
                  </li>
                ))}
              </ul>
            </>}
      </section></> }] : []),
        ...(c.office_id === 'mayor' ? [{ name: 'Integrity checks', body: <CandidateChecks c={c} official={[...(local?.officials ?? []), ...(local?.running.map((r) => r.official) ?? [])].find((o) => o.name === c.name)} /> }] : []),
        { name: 'Funding', body: <section className="max-w-3xl"><h2 className="mb-6 display text-5xl">Campaign cash</h2><FundingSummary funding={c.funding} /></section> },
      ]} />}
    </Page>
  )
}

export function Compare({ id }: { id: string }) {
  const { issues, positions, key_votes } = useBallot()
  const { office, running } = useRace(id)
  // More than this many columns gets too narrow to read.
  const most = useMemo(() => (APP || window.innerWidth < 700 ? 2 : 4), [])
  const [picked, setPicked] = useState(() => running.slice(0, 2).map((c) => c.id))
  if (!office || running.length === 0) return <Page><PageTitle>Race not found</PageTitle><LinkButton to="candidates">See all candidates</LinkButton></Page>
  const shown = running.filter((c) => picked.includes(c.id))
  const grid = { gridTemplateColumns: `repeat(${shown.length}, minmax(0, 1fr))` }
  const rows: { title: string; cell: (c: Candidate) => React.ReactNode }[] = [
    { title: 'Job', cell: (c) => c.occupation },
    { title: 'In this office now?', cell: (c) => (c.incumbent ? 'Yes' : 'No') },
    { title: 'Campaign cash on hand', cell: (c) => c.funding ? <><b className="text-2xl font-medium">{money(c.funding.cash)}</b><br /><SourceLink short url={c.funding.source_url} /></> : 'No figure found' },
    ...(key_votes.length ? [{ title: 'Key votes', cell: (c: Candidate) => {
      const votes = key_votes.filter((v) => v.candidate_id === c.id)
      return votes.length ? <ul className="space-y-2">{votes.map((v) => <li key={v.id}><b>{v.vote}:</b> {v.title}<br /><SourceLink short url={v.source_url} /></li>)}</ul> : 'Has not held this office'
    } }] : []),
  ]
  return (
    <Page>
      <PageTitle intro={`${office.area}. Same facts, same order, for every candidate.`}>Compare: {office.name}</PageTitle>
      {running.length > 2 && (
        <fieldset className="flex flex-wrap gap-4"><legend className="mb-3 font-semibold">Choose up to {most} to compare. It starts with the first two on the ballot.</legend>
          {running.map((c) => {
            const on = shown.includes(c)
            return <label key={c.id} className="flex min-h-12 items-center gap-3 border border-line rounded-box bg-panel px-4 font-medium">
              <input type="checkbox" className="tick" checked={on} disabled={on ? shown.length === 1 : shown.length >= most} onChange={() => setPicked(on ? picked.filter((h) => h !== c.id) : [...picked, c.id])} />{c.name}
            </label>
          })}
        </fieldset>
      )}
      <div className="border border-line rounded-box bg-panel shadow-lift">
        <div className="sticky top-[var(--stick)] z-20 grid border-b border-line bg-raised text-ink" style={grid}>
          {shown.map((c) => <h2 key={c.id} className="border-void p-3 text-xl not-last:border-r sm:p-5 sm:text-4xl"><a className="underline decoration-2 underline-offset-4" href={`#candidate-${c.id}`}>{c.name}</a></h2>)}
        </div>
        {rows.map((r) => (
          <section key={r.title} className="border-b border-line">
            <h3 className="border-b border-line bg-raised px-4 py-2 text-base">{r.title}</h3>
            <div className="grid" style={grid}>{shown.map((c) => <div key={c.id} className="border-line p-3 not-last:border-r sm:p-5"><span className="sr-only">{c.name}: </span>{r.cell(c)}</div>)}</div>
          </section>
        ))}
        {[...issues].sort((a, b) => a.sort_order - b.sort_order).filter((i) => shown.some((c) => positions.some((p) => p.candidate_id === c.id && p.issue_id === i.id))).map((i) => (
          <section key={i.id} className="border-b border-line last:border-b-0">
            <h3 className="border-b border-line bg-raised px-4 py-2 text-base">{i.name}: “{i.statement}”</h3>
            <div className="grid" style={grid}>
              {shown.map((c) => {
                const p = positions.find((x) => x.candidate_id === c.id && x.issue_id === i.id)
                return (
                  <div key={c.id} className="flex flex-col border-line p-3 not-last:border-r sm:p-5">
                    <span className="sr-only">{c.name}: </span>
                    {p ? <><p className="mb-3">{p.summary}</p><div className="mt-auto"><SpectrumBar marks={[{ label: c.name, value: p.spectrum_value }]} low="Disagree" high="Agree" /><SourceLink short url={p.source_url} /></div></> : <p className="text-dim">No public position found.</p>}
                  </div>
                )
              })}
            </div>
          </section>
        ))}
      </div>
      <p><TextLink to="ballot">Back to your ballot</TextLink></p>
    </Page>
  )
}
