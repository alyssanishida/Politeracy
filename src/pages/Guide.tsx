import { useState } from 'react'
import { Page } from '../components/Shell'
import { SourceLink } from '../components/Source'
import { Terms } from '../components/Terms'
import { Sticker } from '../components/Sticker'
import { Card, LinkButton, Notice, PageTitle, Tag, Toggle } from '../components/ui'
import { useAppData, useBallot, usePlace } from '../data/AppData'
import type { VoteMethod } from '../data/types'
import { daysUntil, longDate } from '../lib/dates'

const METHODS: [VoteMethod, string, string][] = [
  ['mail', 'By mail', 'Fill it in at home.'],
  ['early', 'Early, in person', 'Skip the Election Day rush.'],
  ['election-day', 'On Election Day', 'Go to your polling place.'],
]

export function Guide() {
  const { guide, election: next } = useBallot()
  const { user: { plan }, update } = useAppData()
  const steps = guide
    .filter((s) => (s.methods.length === 0 || (plan.method && s.methods.includes(plan.method))) && (!s.first_time_only || plan.first_time))
    // Someone registering for the first time has nothing to look up yet.
    .filter((s) => !(plan.first_time && s.id === 'check-registration'))
    .sort((a, b) => a.sort_order - b.sort_order)
  const done = steps.filter((s) => plan.done.includes(s.id)).length
  const change = (part: Partial<typeof plan>) => update({ plan: { ...plan, ...part } })
  return (
    <Page>
      <PageTitle intro="Tell us how you want to vote. We’ll give you the steps, in order, with your dates."
        sticker={done === steps.length ? <Sticker symbol="voted" text="ALL STEPS DONE" /> : <Sticker symbol="box" text="MAKE A PLAN" />}>How to vote</PageTitle>
      <fieldset>
        <legend className="text-2xl font-semibold">How do you want to vote?</legend>
        <div className="mt-4 grid gap-5 md:grid-cols-3">
          {METHODS.map(([key, label, text]) => (
            <label key={key} className="block border border-line rounded-box bg-panel p-5 shadow-lift has-checked:bg-ink has-checked:text-void has-focus-visible:outline-4 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue">
              <input type="radio" name="method" className="sr-only" checked={plan.method === key} onChange={() => change({ method: key })} />
              <span className="block text-2xl font-semibold">{label}</span>{text}
            </label>
          ))}
        </div>
      </fieldset>
      <Card className="px-5 py-3"><Toggle checked={plan.first_time} onChange={(first_time) => change({ first_time })}>This is my first time voting</Toggle></Card>
      <section aria-labelledby="steps">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="steps" className="display text-5xl">Your steps</h2>
          <p role="status" className="font-medium">{done} of {steps.length} done</p>
        </div>
        {!plan.method && <p className="mt-3 text-lg">These steps are for everyone. Choose a way to vote to see the rest.</p>}
        <ol className="mt-5 border border-line rounded-box bg-panel shadow-lift">
          {steps.map((s, i) => {
            const checked = plan.done.includes(s.id)
            const day = s.due && next[s.due]
            return (
              <li key={s.id} className={`grid grid-cols-[auto_1fr] border-b border-line last:border-b-0 ${checked ? 'bg-hover' : ''}`}>
                <span aria-hidden className="numeral flex w-16 items-start justify-center border-r border-line pt-6 text-5xl sm:w-24 sm:text-6xl">{i + 1}</span>
                <div className="p-4 sm:p-5">
                  <h3 className="text-2xl">{s.title}</h3>
                  {day && <p className="mt-2"><Tag tone={!checked && daysUntil(day) >= 0 && daysUntil(day) <= 14 ? 'red' : 'white'}>{daysUntil(day) < 0 ? `Passed: ${longDate(day)}` : `By ${longDate(day)}`}</Tag></p>}
                  <p className="mt-2 max-w-2xl text-lg"><Terms text={s.text} /></p>
                  <label className="mt-3 inline-flex min-h-12 items-center gap-3 font-medium">
                    <input type="checkbox" className="tick" checked={checked} onChange={() => change({ done: checked ? plan.done.filter((d) => d !== s.id) : [...plan.done, s.id] })} />
                    Done<span className="sr-only">: {s.title}</span>
                  </label>
                </div>
              </li>
            )
          })}
        </ol>
        <div className="mt-3 flex flex-col items-start">{[...new Set(steps.map((s) => s.source_url))].map((u) => <SourceLink key={u} url={u} />)}</div>
      </section>
      <Notice title="Rules differ by state">ID rules, deadlines, and mail voting are not the same everywhere. These steps are for your area only. Check the official source before you go.</Notice>
      <div className="flex flex-wrap gap-4"><LinkButton to="quick">Read my ballot in a few minutes</LinkButton><LinkButton to="words" tone="white">Look up a word</LinkButton></div>
    </Page>
  )
}

export function Words() {
  const { glossary } = usePlace()
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const found = [...glossary].sort((a, b) => a.term.localeCompare(b.term)).filter((g) => !q || [g.term, g.meaning, ...g.aliases].some((t) => t.toLowerCase().includes(q)))
  return (
    <Page>
      <PageTitle intro="Election words in plain English. Around the app, tap any word with a dotted line to see what it means." sticker={<Sticker symbol="words" text="PLAIN ENGLISH" />}>Word list</PageTitle>
      <div className="max-w-xl">
        <label htmlFor="word-search" className="text-xl font-semibold">Find a word</label>
        <input id="word-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} className="mt-2 min-h-14 w-full border border-line rounded-box bg-panel px-4 text-lg" />
        <p role="status" className="mt-2">{found.length === 0 ? 'No match. Try another word, or use the Ask button.' : `${found.length} ${found.length === 1 ? 'word' : 'words'}`}</p>
      </div>
      {found.length > 0 && <dl className="grid border-t border-l border-line bg-panel md:grid-cols-2">
        {found.map((g) => <div key={g.term} className="border-r border-b border-line p-5"><dt className="text-2xl font-semibold tracking-tight">{g.term}</dt><dd className="mt-2 text-lg">{g.meaning}</dd></div>)}
      </dl>}
      <div className="flex flex-col items-start"><p className="text-dim">Meanings are in our own words, based on these sources.</p>{[...new Set(found.map((g) => g.source_url))].map((u) => <SourceLink key={u} url={u} />)}</div>
    </Page>
  )
}
