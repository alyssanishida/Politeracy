import { useState, type ReactNode } from 'react'
import { OfficeExplainer, candidateLine } from '../components/Bits'
import { BallotSheet } from '../components/BallotSheet'
import { Page } from '../components/Shell'
import { SourceLink } from '../components/Source'
import { Sticker } from '../components/Sticker'
import { WardPicker } from '../components/WardPicker'
import { Tabs } from '../components/Tabs'
import { Button, LinkButton, Notice, OutLink, PageTitle, Tag, TextLink } from '../components/ui'
import { COVERAGE } from '../data'
import { useAppData, useBallot, usePlace } from '../data/AppData'
import type { BallotMeasure, Office } from '../data/types'
import { ballotItems, isMeasure, notesText } from '../lib/quick'
import { ExampleBallot } from './StateRules'

const LEVEL = { local: 'Local', state: 'State', national: 'National' }
const TOPICS = ['Schools', 'Housing', 'Transportation', 'Public safety']

/** The main tab. Any ZIP code gets the sheet, and a place with its full list also gets ovals to mark. */
export function Ballot() {
  const ballot = usePlace()
  const local = ballot.local
  return (
    <Page>
      <PageTitle intro={<>Tap an oval, then tap a line to open it. {ballot.election ? 'Mark private notes below.' : ''} <TextLink to="home">Change location</TextLink></>}
        sticker={<Sticker symbol="oval" text="MARK YOUR BALLOT" />}>My ballot</PageTitle>
      <BallotSheet />
      {ballot.also_in.length > 0 && <Notice title="This ZIP code crosses a state line">Part of {ballot.place.zip} is in {ballot.also_in.join(' and ')}. This page shows {ballot.rules.name}. If you live on the other side, enter a nearby ZIP code there.</Notice>}
      {ballot.election ? <FullBallot /> : (
        <div className="grid gap-4 lg:grid-cols-2">
          <Notice title="What is not here yet">
            <p>We don’t have a full local ballot for {local?.city || ballot.place.zip}. Towns and counties post their own lists, and no free source covers them all. We leave out anything that two sources don’t agree on.</p>
            <p className="mt-2"><OutLink url={ballot.rules.office_url}>Check the official {ballot.rules.name} election site</OutLink></p>
          </Notice>
          <Notice title="Want to see a full ballot?">
            <p>{COVERAGE.place} has every race and question for its {COVERAGE.year} city election. Opening it changes your location.</p>
            <div className="mt-3"><ExampleBallot /></div>
          </Notice>
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-3">
        {[['map', 'Voting map', 'Places to vote near you.'], ['measures', 'Measures', 'What each question would change.'], ['quiz', 'Match quiz', 'See who lines up with your views, and why.']].map(([to, name, text]) => (
          <a key={to} href={`#${to}`} className="tile rounded-box group border border-line bg-panel p-6 hover:border-edge"><span className="display block text-4xl">{name} <span aria-hidden className="font-sans text-2xl text-dim">→</span></span><span className="mt-2 block text-lg text-dim">{text}</span></a>
        ))}
      </div>
    </Page>
  )
}

function FullBallot() {
  const ballot = useBallot()
  const { user } = useAppData()
  const items = ballotItems(ballot)
  const marked = items.filter((i) => user.ballot[i.id] && user.ballot[i.id] !== 'undecided').length
  return (
    <section>
      <h2 className="display mb-5 text-5xl">Fill it in</h2>
      <Tabs label="Fill in your ballot" tabs={[
        { name: 'Mark my ballot', body: <Contests items={items} marked={marked} /> },
        { name: 'What each office does', body: <OfficeTopics /> },
        { name: 'Take my notes', body: <Notes /> },
      ]} />
    </section>
  )
}

function Contests({ items, marked }: { items: (Office | BallotMeasure)[]; marked: number }) {
  const { election } = useBallot()
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-xl font-semibold" role="status">{marked === items.length ? 'All marked. You are ready to vote.' : `${marked} of ${items.length} marked`}</p>
        <LinkButton to="quick" tone="white">Short on time? Try the quick ballot</LinkButton>
      </div>
      <div className="gap-4 md:columns-2 xl:columns-3 [&>*]:mb-4 [&>*]:break-inside-avoid">
        {items.map((item, i) => isMeasure(item)
          ? <MeasureContest key={item.id} measure={item} number={i + 1} />
          : <Race key={item.id} office={item} number={i + 1} />)}
      </div>
      <div><p className="max-w-3xl text-dim">{election.ballot_note}</p><SourceLink url={election.ballot_source_url} /></div>
    </>
  )
}

function Contest({ id, number, title, where, rule, top, options, children }: { id: string; number: number; title: string; where: string; rule: string; top?: ReactNode; options: { key: string; label: string; detail?: string; link?: ReactNode }[]; children: ReactNode }) {
  const { user, update } = useAppData()
  const value = user.ballot[id]
  return (
    <section aria-labelledby={`title-${id}`} className="flex flex-col border border-line rounded-box bg-panel">
      <header className="flex items-stretch border-b border-line bg-raised text-ink">
        <span aria-hidden className="numeral flex w-16 shrink-0 items-center justify-center border-r border-void text-5xl">{number}</span>
        <div className="p-3"><h2 id={`title-${id}`} className="text-2xl">{title}</h2><p className="mt-1 text-base leading-snug">{where}</p></div>
      </header>
      <fieldset>
        <legend className="w-full border-b border-line bg-raised px-4 py-2 text-base font-medium">{rule}</legend>
        {top}
        {options.length > 0 && [...options, { key: 'undecided', label: 'Not decided yet' }].map((o) => (
          <div key={o.key} className="border-b border-line">
            <label className="flex min-h-14 items-center gap-4 px-4 py-3 hover:bg-hover has-focus-visible:outline-4 has-focus-visible:-outline-offset-4 has-focus-visible:outline-blue">
              <input type="radio" className="sr-only" name={id} checked={value === o.key} onChange={() => update({ ballot: { ...user.ballot, [id]: o.key } })} />
              <span aria-hidden className={`h-6 w-10 shrink-0 rounded-[50%] border border-edge rounded-box ${value === o.key ? 'bg-ink' : 'bg-panel'}`} />
              <span className="leading-snug"><span className={o.key === 'undecided' ? 'font-medium' : 'text-xl font-semibold'}>{o.label}</span>{o.detail && <span className="block text-base">{o.detail}</span>}</span>
            </label>
            {o.link && <div className="-mt-2 pb-2 pl-18">{o.link}</div>}
          </div>
        ))}
      </fieldset>
      <div className="mt-auto flex flex-col items-start gap-4 p-4">{children}</div>
    </section>
  )
}

function Race({ office, number }: { office: Office; number: number }) {
  const { candidates } = useBallot()
  const running = candidates.filter((c) => c.office_id === office.id).sort((a, b) => a.ballot_order - b.ballot_order)
  return (
    <Contest id={office.id} number={number} title={office.name} where={`${LEVEL[office.level]}. ${office.area}.`} rule="Vote for one. Runoff if no one gets more than half."
      top={office.by_ward && <WardPicker />}
      options={running.map((c) => ({ key: c.id, label: c.name, detail: [c.occupation && `${c.occupation}.`, candidateLine(c), c.status && 'Petition challenge open.'].filter(Boolean).join(' '), link: <TextLink to={`candidate-${c.id}`}>Profile<span className="sr-only"> of {c.name}</span></TextLink> }))}>
      <div className="w-full"><OfficeExplainer office={office} /></div>
      {running.length > 1 && running.some((c) => c.background) && <LinkButton to={`compare-${office.id}`} className="w-full">Compare side by side</LinkButton>}
    </Contest>
  )
}

function MeasureContest({ measure: m, number }: { measure: BallotMeasure; number: number }) {
  return (
    <Contest id={m.id} number={number} title={`Question ${m.letter}: ${m.title}`} where={`${LEVEL[m.level]}. ${m.area}.`} rule={m.passes_with}
      options={[{ key: 'yes', label: 'YES', detail: m.yes_effect }, { key: 'no', label: 'NO', detail: m.no_effect }]}>
      <LinkButton to={m.id} className="w-full">Read Question {m.letter}</LinkButton>
    </Contest>
  )
}

/** The same four questions for every office, so they are easy to compare. */
export function OfficeTopics() {
  const { offices } = useBallot()
  return (
    <>
      <p className="max-w-2xl text-lg">How each office shapes four parts of daily life. This includes offices you vote on in other elections.</p>
      <div className="space-y-6">
        {[...offices].sort((a, b) => a.ballot_order - b.ballot_order).map((o) => (
          <section key={o.id} className="border border-line rounded-box">
            <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line bg-raised p-4">
              <div><h2 className="text-2xl">{o.name}</h2><p>{o.area}</p></div>
              <Tag tone={o.election_id ? 'ink' : 'white'}>{o.election_id ? 'On this ballot' : o.next_vote}</Tag>
            </header>
            <dl className="grid sm:grid-cols-2 xl:grid-cols-4">
              {TOPICS.map((t) => (
                <div key={t} className="-mr-0.5 -mb-0.5 border-r border-b border-line p-4"><dt className="text-lg font-semibold">{t}</dt><dd className="mt-1">{o.daily_life.find((d) => d.topic === t)?.text ?? 'We found no official source on this.'}</dd></div>
              ))}
            </dl>
            <div className="border-t border-line px-4 py-1"><SourceLink url={o.source_url} /></div>
          </section>
        ))}
      </div>
    </>
  )
}

export function Notes() {
  const ballot = useBallot()
  const { user, update } = useAppData()
  const [copied, setCopied] = useState<'' | 'ok' | 'failed'>('')
  const text = notesText(ballot, user.ballot)
  const copy = () => navigator.clipboard.writeText(text).then(() => setCopied('ok'), () => setCopied('failed'))
  return (
    <>
      <p className="max-w-2xl text-lg">Your marks are not a vote. You still need to fill in your real ballot. Rules about phones at the polls differ by state, so a paper copy is the safe choice.</p>
      <label htmlFor="notes" className="mb-2 block text-xl font-semibold">My ballot notes</label>
      <textarea id="notes" readOnly rows={9} value={text} className="w-full border border-line rounded-box bg-panel p-4 text-lg" />
      <div className="flex flex-wrap gap-4">
        <Button onClick={copy}>Copy my notes</Button>
        <Button tone="white" disabled={Object.keys(user.ballot).length === 0} onClick={() => update({ ballot: {} })}>Clear my marks</Button>
      </div>
      <p role="status" className="font-medium empty:hidden">{copied === 'ok' ? 'Copied. Paste it into a message or document, then print it or write it down.' : copied === 'failed' ? 'Copying is blocked here. Select the text above and copy it.' : ''}</p>
    </>
  )
}
