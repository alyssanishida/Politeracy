import { Fragment, useEffect, useRef, useState } from 'react'
import { APP } from '../lib/format'
import { candidateLine } from '../components/Bits'
import { Marks } from '../components/Marks'
import { Page } from '../components/Shell'
import { SourceLink } from '../components/Source'
import { WardPicker } from '../components/WardPicker'
import { Terms } from '../components/Terms'
import { Sticker } from '../components/Sticker'
import { Button, Card, LinkButton, PageTitle, TextLink } from '../components/ui'
import { useAppData, useBallot } from '../data/AppData'
import type { Office } from '../data/types'
import { ballotItems, biggestSplits, isMeasure, quickText } from '../lib/quick'
import { readingSeconds } from '../lib/reading'

export function Quick() {
  const b = useBallot()
  const { user } = useAppData()
  const items = ballotItems(b)
  const [index, setIndex] = useState(0)
  const heading = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)
  useEffect(() => { if (moved.current) { window.scrollTo(0, 0); heading.current?.focus({ preventScroll: true }) } }, [index])
  const move = (to: number) => { moved.current = true; setIndex(to) }
  const minutes = (from: number) => Math.max(1, Math.round(items.slice(from).reduce((s, i) => s + readingSeconds(quickText(b, i)), 0) / 60))
  const done = index >= items.length
  const item = items[index]
  return (
    <Page>
      <PageTitle intro={`Short on time? These are your races and questions in about ${minutes(0)} minutes. One card for each choice.`} sticker={<Sticker symbol="clock" text="SHORT ON TIME" />}>Quick ballot</PageTitle>
      <div>
        <div className="flex justify-between gap-4 font-medium"><p>{done ? 'All done' : `Card ${index + 1} of ${items.length}`}</p><p>{done ? '' : `About ${minutes(index)} min left`}</p></div>
        <div className="mt-2 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${items.length}, 1fr)` }} aria-hidden>
          {items.map((i, n) => <span key={i.id} className={`h-5 border border-line rounded-box ${n < index ? 'bg-ink' : n === index ? 'bg-blue' : 'bg-panel'}`} />)}
        </div>
      </div>
      {done ? (
        <Card as="section" className="space-y-5 p-5 sm:p-8">
          <h2 ref={heading} tabIndex={-1} className="display text-5xl">You’ve seen every card.</h2>
          <p className="text-lg">You marked {items.filter((i) => user.ballot[i.id] && user.ballot[i.id] !== 'undecided').length} of {items.length}. You can change your notes at any time.</p>
          <div className="flex flex-wrap gap-4"><LinkButton to="guide">Plan how to vote</LinkButton><LinkButton to="ballot" tone="white">Copy my notes or read more</LinkButton><Button tone="white" onClick={() => move(0)}>Start over</Button></div>
        </Card>
      ) : (
        <Card as="section" key={item.id}>
          <header className="border-b border-line bg-raised p-5 text-ink sm:p-6">
            <h2 ref={heading} tabIndex={-1} className="text-3xl sm:text-5xl">{isMeasure(item) ? `Question ${item.letter}: ${item.title}` : item.name}</h2>
            <p className="mt-2 text-lg">{item.area}</p>
          </header>
          <div className="space-y-6 p-4 sm:p-6">
            {isMeasure(item) ? (
              <>
                <p className="max-w-3xl text-xl"><Terms text={item.summary} /></p>
                <div className="grid border border-line rounded-box md:grid-cols-2">
                  {[['YES', item.yes_effect], ['NO', item.no_effect]].map(([k, t]) => <div key={k} className="border-line p-4 not-last:border-b md:not-last:border-r md:not-last:border-b-0"><h3 className="text-4xl">{k}</h3><p className="mt-2 text-lg">{t}</p></div>)}
                </div>
                <SourceLink url={item.sources[0]} />
                <Marks id={item.id} legend={`My notes for Question ${item.letter}`} options={[['yes', 'YES'], ['no', 'NO']]} />
                <TextLink to={item.id}>See possible effects, costs, and full details</TextLink>
              </>
            ) : <QuickRace office={item} />}
            <div className={APP ? 'pin justify-between' : 'flex justify-between gap-4 border-t border-line pt-5'}>
              <Button tone="white" disabled={index === 0} onClick={() => move(index - 1)}>Back</Button>
              <Button onClick={() => move(index + 1)}>{index === items.length - 1 ? 'Finish' : 'Next'}</Button>
            </div>
          </div>
        </Card>
      )}
    </Page>
  )
}

function QuickRace({ office }: { office: Office }) {
  const b = useBallot()
  const running = b.candidates.filter((c) => c.office_id === office.id).sort((x, y) => x.ballot_order - y.ballot_order)
  const splits = biggestSplits(b, running)
  return (
    <>
      <p className="max-w-3xl text-xl"><Terms text={office.what_it_does} /></p>
      <SourceLink url={office.source_url} />
      {office.by_ward && <div className="rounded-box max-w-xl border border-line bg-raised"><WardPicker /></div>}
      {running.length > 0 && <section>
        <h3 className="text-2xl">Who is running</h3>
        <ul className="mt-3 grid gap-x-8 sm:grid-cols-2">
          {running.map((c) => <li key={c.id} className="border-b border-line py-3"><a className="inline-block py-1 text-lg font-medium underline decoration-1 underline-offset-4" href={`#candidate-${c.id}`}>{c.name}</a><span className="block text-dim">{c.occupation || candidateLine(c)}</span></li>)}
        </ul>
        <SourceLink url={b.election.ballot_source_url} />
      </section>}
      {splits.length > 0 && <section>
        <h3 className="text-2xl">Where they split the most</h3>
        <div className="mt-4 space-y-4">
          {splits.map((d) => (
            <div key={d.issue.id} className="rounded-box border border-line bg-raised p-5">
              <h4 className="text-xl font-medium">“{d.issue.statement}”</h4>
              <dl className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-[auto_1fr]">
                {([['Agree', d.agree], ['Neutral', d.neutral], ['Disagree', d.disagree], ['No position found', d.unknown]] as const).filter(([, l]) => l.length).map(([label, l]) => <Fragment key={label}><dt className="font-semibold">{label}</dt><dd className="text-dim">{l.map((c) => c.name).join(', ')}</dd></Fragment>)}
              </dl>
            </div>
          ))}
        </div>
        <TextLink to={`compare-${office.id}`}>Compare them on every issue, with sources</TextLink>
      </section>}
      {running.length > 0 && <Marks id={office.id} legend="My notes for this race" options={running.map((c) => [c.id, c.name])} />}
    </>
  )
}
