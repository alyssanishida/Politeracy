import { useEffect, useState } from 'react'
import { APP } from '../lib/format'
import { Monogram } from '../components/Bits'
import { OfficialChecks } from '../components/Integrity'
import { Page } from '../components/Shell'
import { Sources } from '../components/Source'
import { Tabs } from '../components/Tabs'
import { LinkButton, Notice, OutLink, PageTitle, Tag } from '../components/ui'
import { useAppData } from '../data/AppData'
import type { Official } from '../data/types'
import { PARTY, RECORD, castVotes } from '../data/us/congress'
import { findOfficial } from '../data/us/local'
import { fullDate } from '../lib/dates'

/** One member of Congress: how they voted, integrity checks, and how to reach them. */
export function OfficialProfile({ id }: { id: string }) {
  const [o, setOfficial] = useState<Official | null | undefined>(null)
  useEffect(() => { let live = true; findOfficial(id).then((x) => live && setOfficial(x), () => live && setOfficial(undefined)); return () => { live = false } }, [id])
  if (o === null) return <Page><PageTitle>Loading…</PageTitle></Page>
  if (!o) return <Page><PageTitle>Person not found</PageTitle><LinkButton to="candidates">See all candidates</LinkButton></Page>
  return (
    <Page>
      <header className="rounded-box grid border border-line bg-panel shadow-lift md:grid-cols-[auto_1fr]">
        <Monogram name={o.name} className={APP ? 'mt-5 ml-5 h-20 w-20 text-4xl' : "h-40 w-full border-0 border-b text-[6rem] leading-none md:h-full md:min-h-72 md:w-72 md:border-r md:border-b-0 md:text-[9rem]"} />
        <div className="flex flex-col gap-5 p-5 sm:p-8">
          <div>
            <h1 tabIndex={-1} className="display text-[clamp(2.6rem,6.5vw,5rem)]">{o.name}</h1>
            <p className="mt-3 text-xl font-medium">{o.office}, {o.area}</p>
          </div>
          <dl className={`grid gap-x-6 gap-y-2 ${APP ? 'grid-cols-[auto_1fr]' : 'sm:grid-cols-[auto_1fr]'}`}>
            <dt className="font-semibold">Party</dt><dd>{PARTY[o.party]}</dd>
            <dt className="font-semibold">In this office since</dt><dd>{o.since}</dd>
            {o.phone && <><dt className="font-semibold">Washington office</dt><dd><a className="inline-block py-1 font-medium text-blue underline underline-offset-4" href={`tel:+1-${o.phone}`}>{o.phone}</a></dd></>}
          </dl>
          <div className="mt-auto flex flex-wrap gap-x-6">
            {o.site && <OutLink url={o.site}>Official website</OutLink>}
            {o.bioguide && <OutLink url={`https://bioguide.congress.gov/search/bio/${o.bioguide}`}>Official biography</OutLink>}
            {o.govtrack && <OutLink url={`https://www.govtrack.us/congress/members/x/${o.govtrack}`}>Every vote and bill</OutLink>}
          </div>
        </div>
      </header>
      {o.note && <Notice title="Good to know">{o.note}</Notice>}
      <Tabs label={`About ${o.name}`} tabs={[{ name: 'Key votes', body: <Votes o={o} /> }, { name: 'Integrity checks', body: <OfficialChecks o={o} /> }]} />
      <div className="flex flex-wrap gap-4"><LinkButton to="quiz">See how your views compare</LinkButton><LinkButton to="ballot" tone="white">Back to my ballot</LinkButton></div>
      <Sources urls={[RECORD.members.url, (o.chamber === 'house' ? RECORD.clerk : RECORD.senate).url]} />
    </Page>
  )
}

function Votes({ o }: { o: Official }) {
  const { user } = useAppData()
  const votes = castVotes(o)
  if (!votes.length) return <p className="max-w-2xl text-lg">{o.name} has not voted on these bills in Congress, so there is nothing to show yet.</p>
  return (
    <section>
      <h2 className="display text-5xl">Votes on 12 big issues</h2>
      <p className="mt-3 max-w-3xl text-lg text-dim">These are real votes from 2025 and 2026. A bill often does many things, so a vote does not always show the full reason behind it.</p>
      <ul className="mt-6 grid gap-4 md:grid-cols-2">
        {votes.map(({ issue, roll, vote, agrees }) => {
          const you = user.quiz[issue.id]
          return (
            <li key={issue.id} className="rounded-box flex flex-col border border-line bg-panel p-5">
              <p className="font-mono text-sm text-dim">{issue.name}</p>
              <h3 className="mt-2 text-2xl">{vote === 'Missed' ? 'Did not vote' : `Voted ${vote}`} <span className="text-dim">on the {issue.bill}</span></h3>
              <p className="mt-3 text-lg">A yes vote was to {issue.yes_meant}. {issue.plain}</p>
              <p className="mt-2">{roll.chamber === 'house' ? 'House' : 'Senate'}, {fullDate(roll.day)}. {roll.result}.</p>
              {you !== undefined && agrees !== null && <p className="mt-3"><Tag tone="ink">You said {you} of 10. This vote {agrees ? 'agrees' : 'disagrees'} with the statement</Tag></p>}
              <div className="mt-auto pt-3"><Sources urls={[roll.url, RECORD.voteview.url, ...issue.news.map((n) => n.url)]} /></div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
