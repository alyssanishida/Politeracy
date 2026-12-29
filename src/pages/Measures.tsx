import { Marks } from '../components/Marks'
import { DoTheMath, Wording } from '../components/MeasureTools'
import { Page } from '../components/Shell'
import { SourceLink } from '../components/Source'
import { Sticker } from '../components/Sticker'
import { Tabs } from '../components/Tabs'
import { Button, LinkButton, PageTitle } from '../components/ui'
import { useBallot } from '../data/AppData'
import type { BallotMeasure } from '../data/types'
import { useAsk } from '../lib/ask'

/** One measure at a time. With no id, it opens the first one on the ballot. */
export function Measures({ id }: { id?: string }) {
  const { measures } = useBallot()
  const ask = useAsk()
  const list = [...measures].sort((a, b) => a.ballot_order - b.ballot_order)
  const m = id ? list.find((x) => x.id === `measure-${id}`) : list[0]
  if (!m) return <Page><PageTitle>Measure not found</PageTitle><LinkButton to="measures">See all measures</LinkButton></Page>
  return (
    <Page>
      <nav aria-label="Measures" className="flex border border-line rounded-box">
        {list.map((x) => (
          <a key={x.id} href={`#${x.id}`} aria-current={x === m ? 'page' : undefined}
            className={`flex min-h-16 flex-1 items-center justify-center gap-2 border-line px-2 font-semibold not-first:border-l ${x === m ? 'bg-ink text-void' : 'hover:bg-hover'}`}>
            <span className="max-sm:sr-only">Question</span><span className="numeral text-4xl">{x.letter}</span>
          </a>
        ))}
      </nav>
      <PageTitle intro={`Question ${m.letter}. ${m.area}. ${m.passes_with}.`} sticker={<Sticker symbol="page" text="READ BEFORE YOU VOTE" />}>{m.title}</PageTitle>
      <Tabs label={`About Question ${m.letter}`} tabs={[
        { name: 'What it does', body: <WhatItDoes m={m} /> },
        { name: 'Possible effects', body: <Effects m={m} /> },
        ...(m.calculator ? [{ name: 'Cost or gain', body: <DoTheMath calculator={m.calculator} letter={m.letter} /> }] : []),
        { name: 'Who it affects', body: <WhoItAffects m={m} /> },
      ]} />
      <Marks id={m.id} legend={`My notes for Question ${m.letter}`} options={[['yes', 'YES'], ['no', 'NO']]} />
      <div className="flex flex-wrap gap-4"><Button onClick={() => ask(`Explain Question ${m.letter} simply.`)}>Ask about Question {m.letter}</Button><LinkButton to="ballot" tone="white">Back to my ballot</LinkButton></div>
    </Page>
  )
}

function WhatItDoes({ m }: { m: BallotMeasure }) {
  return (
    <>
      <Wording measure={m} />
      <div className="grid border border-line rounded-box md:grid-cols-2">
        {[['What a YES vote does', m.yes_effect, 'hatch-a'], ['What a NO vote does', m.no_effect, 'hatch-b']].map(([title, text, hatch]) => (
          <div key={title} className="border-line not-last:border-b md:not-last:border-r md:not-last:border-b-0">
            <div aria-hidden className={`h-6 border-b border-line ${hatch}`} />
            <div className="p-4 sm:p-5"><h2 className="text-2xl">{title}</h2><p className="mt-3 text-lg">{text}</p></div>
          </div>
        ))}
      </div>
      <Sources m={m} />
    </>
  )
}

function Effects({ m }: { m: BallotMeasure }) {
  if (!m.pros.length) return <><p className="max-w-2xl text-lg">We found no published arguments for or against this question. We leave this blank instead of guessing.</p><Sources m={m} /></>
  return (
    <>
      <p className="max-w-2xl text-lg text-dim">Arguments come from the sources below. Where a line says “could,” it is our reading of the question’s wording.</p>
      <div className="grid gap-8 md:grid-cols-2">
        {[['Positive', m.pros], ['Negative', m.cons]].map(([title, list]) => (
          <div key={title as string}>
            <h2 className="border-b border-line pb-2 text-2xl">{title}</h2>
            <ul className="mt-4 list-[square] space-y-3 pl-5 text-lg">{(list as string[]).map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        ))}
      </div>
      <Sources m={m} />
    </>
  )
}

function WhoItAffects({ m }: { m: BallotMeasure }) {
  return (
    <div className="flex flex-col items-start gap-4">
      <p className="max-w-2xl text-lg">{m.who}</p>
      {m.who_source && <SourceLink url={m.who_source} />}
      <LinkButton to="impact" tone="white">See data on groups like mine</LinkButton>
    </div>
  )
}

const Sources = ({ m }: { m: BallotMeasure }) => <div className="flex flex-col items-start">{m.sources.map((s) => <SourceLink key={s} url={s} />)}</div>
