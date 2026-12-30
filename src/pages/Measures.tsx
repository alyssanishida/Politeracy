import { Marks } from '../components/Marks'
import { DoTheMath, Wording } from '../components/MeasureTools'
import { Page } from '../components/Shell'
import { Sources } from '../components/Source'
import { Sticker } from '../components/Sticker'
import { Tabs } from '../components/Tabs'
import { Button, Card, LinkButton, Notice, OutLink, PageTitle, Tag, TextLink } from '../components/ui'
import { usePlace } from '../data/AppData'
import { otherMeasures } from '../data/place'
import type { BallotMeasure, Voice } from '../data/types'
import { useAsk } from '../lib/ask'
import { fullDate } from '../lib/dates'

/** The list of questions, or one of them. Questions from other places can be read too. */
export function Measures({ id }: { id?: string }) {
  const b = usePlace()
  const mine = [...b.measures].sort((x, y) => x.ballot_order - y.ballot_order)
  const others = otherMeasures(b)
  const m = id && [...mine, ...others].find((x) => x.id === `measure-${id}`)
  if (id && !m) return <Page><PageTitle>Measure not found</PageTitle><LinkButton to="measures">See all measures</LinkButton></Page>
  if (m) return <Measure m={m} mine={mine} />
  return (
    <Page>
      <PageTitle intro="A measure is a question that voters decide themselves. Here is each one in everyday words: what changes, who is for or against it, and who could feel it." sticker={<Sticker symbol="page" text="READ BEFORE YOU VOTE" />}>Measures made simple</PageTitle>
      <section>
        <h2 className="display text-5xl">On your ballot</h2>
        {mine.length ? <Cards list={mine} /> : (
          <div className="mt-5"><Notice title={`No statewide questions for ${b.rules.name} yet`}>We found none set for 2027 that two sources report. Your town, county, or school district may add its own. <OutLink url={b.rules.office_url}>Check the official election site</OutLink></Notice></div>
        )}
      </section>
      {others.length > 0 && <section><h2 className="display text-5xl">In other states in 2027</h2><p className="mt-2 text-lg text-dim">You can’t vote on these from {b.place.zip}, but you can see how they work.</p><Cards list={others} /></section>}
    </Page>
  )
}

const Cards = ({ list }: { list: BallotMeasure[] }) => (
  <ul className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
    {list.map((m) => (
      <li key={m.id}><a href={`#${m.id}`} className="tile rounded-box flex h-full flex-col border border-line bg-panel p-6 hover:border-edge">
        <span className="flex items-end justify-between gap-4"><span className="numeral text-7xl">{m.letter}</span><span className="font-mono text-sm text-dim">{fullDate(m.vote_day)}</span></span>
        <span className="mt-5 block text-2xl leading-tight font-semibold">{m.title}</span>
        <span className="mt-1 block text-dim">{m.area}</span>
        <span className="mt-3 block text-lg">{m.summary}</span>
      </a></li>
    ))}
  </ul>
)

function Measure({ m, mine }: { m: BallotMeasure; mine: BallotMeasure[] }) {
  const ask = useAsk()
  const onMine = mine.includes(m)
  return (
    <Page>
      {onMine && mine.length > 1 && (
        <nav aria-label="Measures" className="flex border border-line rounded-box">
          {mine.map((x) => (
            <a key={x.id} href={`#${x.id}`} aria-current={x === m ? 'page' : undefined}
              className={`flex min-h-16 flex-1 items-center justify-center gap-2 border-line px-2 font-semibold not-first:border-l ${x === m ? 'bg-ink text-void' : 'hover:bg-hover'}`}>
              <span className="max-sm:sr-only">Question</span><span className="numeral text-4xl">{x.letter}</span>
            </a>
          ))}
        </nav>
      )}
      <PageTitle intro={<>Question {m.letter}. {m.area}. Vote on {fullDate(m.vote_day)}. {m.passes_with}. <TextLink to="measures">All measures</TextLink></>} sticker={<Sticker symbol="page" text="READ BEFORE YOU VOTE" />}>{m.title}</PageTitle>
      {!onMine && <Notice title="Not on your ballot">This question is for voters in the {m.area}.</Notice>}
      {m.status && <Notice title="This could change">{m.status}</Notice>}
      <Tabs label={`About Question ${m.letter}`} tabs={[
        { name: 'What it asks', body: <WhatItAsks m={m} /> },
        { name: 'What would change', body: <WhatChanges m={m} /> },
        { name: 'For and against', body: <Views m={m} /> },
        { name: 'Who it affects', body: <WhoItAffects m={m} /> },
        ...(m.calculator ? [{ name: 'Cost or gain', body: <DoTheMath calculator={m.calculator} letter={m.letter} /> }] : []),
      ]} />
      {onMine && <Marks id={m.id} legend={`My notes for Question ${m.letter}`} options={[['yes', 'YES'], ['no', 'NO']]} />}
      <div className="flex flex-wrap gap-4">{onMine && <Button onClick={() => ask(`Explain Question ${m.letter} simply.`)}>Ask about Question {m.letter}</Button>}<LinkButton to="ballot" tone="white">Back to my ballot</LinkButton></div>
    </Page>
  )
}

/** YES and NO, always the same size, told apart by pattern and words, never by color. */
const Pair = ({ yes, no }: { yes: [string, React.ReactNode]; no: [string, React.ReactNode] }) => (
  <div className="grid border border-line rounded-box md:grid-cols-2">
    {([[...yes, 'hatch-a'], [...no, 'hatch-b']] as const).map(([title, body, hatch]) => (
      <div key={title} className="border-line not-last:border-b md:not-last:border-r md:not-last:border-b-0">
        <div aria-hidden className={`h-6 border-b border-line ${hatch}`} />
        <div className="p-5 sm:p-6"><h2 className="text-3xl">{title}</h2><div className="mt-3 text-lg">{body}</div></div>
      </div>
    ))}
  </div>
)

const WhatItAsks = ({ m }: { m: BallotMeasure }) => <><Wording measure={m} /><Pair yes={['A YES vote', m.yes_effect]} no={['A NO vote', m.no_effect]} /><Sources urls={m.sources} /></>

function WhatChanges({ m }: { m: BallotMeasure }) {
  const list = (items: string[]) => <ol className="space-y-4">{items.map((t, i) => <li key={t} className="flex gap-4"><span aria-hidden className="numeral text-4xl leading-none">{i + 1}</span><span>{t}</span></li>)}</ol>
  return (
    <>
      <p className="max-w-3xl text-lg text-dim">What is likely to happen next, step by step. No one can know for sure. Where we say “would” or “could,” it comes from the question’s wording, the law, or the reports below.</p>
      <Pair yes={['If it passes', list(m.if_passes)]} no={['If it does not pass', list(m.if_fails)]} />
      <Sources label="Where this comes from" urls={m.sources} />
    </>
  )
}

function Views({ m }: { m: BallotMeasure }) {
  const side = (s: Voice['side'], title: string, points: string[]) => {
    const voices = m.voices.filter((v) => v.side === s)
    return (
      <section>
        <h2 className="border-b border-line pb-3 text-3xl">{title}</h2>
        {points.length > 0 && <ul className="mt-4 list-[square] space-y-3 pl-5 text-lg">{points.map((t) => <li key={t}>{t}</li>)}</ul>}
        {voices.length > 0 && <h3 className="mt-6 text-xl font-semibold">Who says so</h3>}
        <ul className="mt-3 space-y-3">
          {voices.map((v) => <Card as="li" key={v.who} className="p-5"><p className="text-lg font-semibold">{v.who}</p><p className="text-dim">{v.role}</p><p className="mt-3 text-lg">{v.says}</p><Sources urls={[v.source_url]} /></Card>)}
        </ul>
      </section>
    )
  }
  if (!m.pros.length && !m.voices.length) return <><p className="max-w-2xl text-lg">We found no experts, officials, or groups who have spoken for or against this question in the news. We leave this blank instead of guessing.</p><Sources label="Where this comes from" urls={m.sources} /></>
  return (
    <>
      <p className="max-w-3xl text-lg text-dim">These are arguments and opinions, not facts we agree with. We put them in simpler words. Each card says who is talking, so you can weigh their point of view.{!m.voices.length && ' We found no named experts who spoke about this one.'}</p>
      <div className="grid gap-8 md:grid-cols-2">{side('for', 'Reasons for it', m.pros)}{side('against', 'Reasons against it', m.cons)}</div>
      <Sources label="Where this comes from" urls={m.sources} />
    </>
  )
}

function WhoItAffects({ m }: { m: BallotMeasure }) {
  return (
    <>
      <p className="max-w-3xl text-lg">{m.who}</p>
      {m.who_source && <Sources urls={[m.who_source]} />}
      <ul className="grid gap-4 md:grid-cols-2">
        {m.groups.map((g) => <Card as="li" key={g.name} className="flex flex-col items-start p-5"><h2 className="text-2xl">{g.name}</h2><p className="mt-2 mb-4 text-lg">{g.text}</p><div className="mt-auto"><Tag>{g.kind === 'reported' ? 'Reported' : 'Our reading of the wording'}</Tag><div className="mt-2"><Sources urls={[g.source_url]} /></div></div></Card>)}
      </ul>
      <LinkButton to="impact" tone="white">See data on groups like mine</LinkButton>
    </>
  )
}
