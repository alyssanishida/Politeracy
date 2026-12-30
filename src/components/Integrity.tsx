import type { ReactNode } from 'react'
import { useBallot } from '../data/AppData'
import type { Candidate, Official } from '../data/types'
import { RECORD, TYPICAL } from '../data/us/congress'
import { fullDate } from '../lib/dates'
import { Sources } from './Source'
import { Card, Notice, OutLink } from './ui'

/** One check. The bar shows a share out of 100, and the tick shows the middle member. */
function Check({ title, value, share, typical, children }: { title: string; value: string; share?: number; typical?: number; children: ReactNode }) {
  return (
    <Card as="li" className="flex flex-col p-6">
      <h3 className="text-xl font-semibold">{title}</h3>
      <p className="numeral mt-3 text-7xl">{value}</p>
      {share !== undefined && (
        <div aria-hidden className="mt-4">
          <div className="relative h-3 rounded-pill bg-hover"><span className="absolute inset-y-0 left-0 rounded-pill bg-ink" style={{ width: `${share}%` }} />{typical !== undefined && <span className="absolute -inset-y-1.5 w-1 -translate-x-1/2 border-x border-void bg-blue" style={{ left: `${typical}%` }} />}</div>
          {typical !== undefined && <p className="mt-2 text-right font-mono text-sm text-dim">Blue line: middle member, {typical}%</p>}
        </div>
      )}
      <div className="mt-4 space-y-3 text-lg">{children}</div>
    </Card>
  )
}

const Intro = () => (
  <div className="max-w-3xl space-y-3 text-lg">
    <h2 className="display text-5xl">Integrity checks</h2>
    <p className="text-dim">No fair test can turn honesty into one number, so we don’t make one up. These are separate checks from public records. What they mean is up to you.</p>
  </div>
)

export function OfficialChecks({ o }: { o: Official }) {
  const typical = TYPICAL[o.chamber]
  const showed = o.missed === null ? null : Math.round((100 - o.missed) * 10) / 10
  const record = [RECORD.voteview.url, (o.chamber === 'house' ? RECORD.clerk : RECORD.senate).url]
  return (
    <section>
      <Intro />
      <ul className="mt-6 grid gap-4 md:grid-cols-2">
        {showed !== null && o.counted ? (
          <Check title="Shows up to vote" value={`${showed}%`} share={showed} typical={Math.round((100 - typical.missed) * 10) / 10}>
            <p>Voted in {showed}% of {o.counted} votes since January 2025. People miss votes for many reasons, such as illness or a new baby.</p>
            <Sources urls={record} />
          </Check>
        ) : <Check title="Shows up to vote" value="No votes yet"><p>{o.name} is new, so there is nothing to count.</p></Check>}
        {o.along !== null && o.splits ? (
          <Check title="Votes with own party" value={`${o.along}%`} share={o.along} typical={typical.along}>
            <p>This counts {o.splits} votes where most of one party voted against most of the other. A high number is not good or bad. Some people want a team player, and some want someone who breaks from the party more.</p>
            <Sources urls={record} />
          </Check>
        ) : null}
        <Check title="Formal ethics findings" value={String(o.findings.length)}>
          {o.findings.length ? o.findings.map((f) => <div key={f.url} className="border-l-4 border-ink pl-4"><p className="font-semibold">{f.kind}, {fullDate(f.date)}</p><p>{f.text}</p><OutLink url={f.url}>Read the record</OutLink></div>)
            : <p>We found no censure, reprimand, or public ethics letter from Congress about {o.name}.</p>}
          <p className="text-base text-dim">We count only final actions by Congress. Open cases and claims that were not proven are left out. Members also vote on censures, so politics can play a part.</p>
          <Sources urls={[RECORD.misconduct.url]} />
        </Check>
        <Check title="Money records" value="Public">
          <p>By law, people who run for Congress must report who gives them money and how they spend it.</p>
          {o.fec ? <OutLink url={`https://www.fec.gov/data/candidate/${o.fec}/`}>See the reports at the Federal Election Commission</OutLink> : <OutLink url="https://www.fec.gov/data/candidates/">Search the Federal Election Commission</OutLink>}
          <p className="text-base text-dim">We link to the reports and do not score them.</p>
        </Check>
      </ul>
    </section>
  )
}

/** The same idea for someone running for mayor, with the checks that public records allow. */
export function CandidateChecks({ c, official }: { c: Candidate; official?: Official }) {
  const { issues, positions } = useBallot()
  const mine = positions.filter((p) => p.candidate_id === c.id)
  const settled = c.record.filter((r) => /ethics/i.test(r.text))
  return (
    <section>
      <Intro />
      <ul className="mt-6 grid gap-4 lg:grid-cols-3">
        <Check title="Answers in public" value={`${mine.length} of ${issues.length}`} share={(mine.length / issues.length) * 100}>
          <p>The number of quiz statements where voters can read this campaign’s view. A low number can mean we could not find an answer that two sources agree on.</p>
          {mine.length > 0 && <Sources label="Where the answers are" urls={mine.map((p) => p.source_url)} />}
        </Check>
        <Check title="Formal ethics findings" value={String(settled.length)}>
          {settled.length ? settled.map((r) => <div key={r.text} className="border-l-4 border-ink pl-4"><p>{r.text}</p><Sources urls={[r.source_url, ...(r.also ?? [])]} /></div>) : <p>We found no settled ethics case in the reports we use. That is not proof that there is none.</p>}
          <p className="text-base text-dim">We count only settled or decided cases. Open cases and claims that were not proven are left out.</p>
        </Check>
        <Check title="Money records" value="Public">
          <p>Campaigns in Illinois must report who gives them money and how they spend it.</p>
          <OutLink url="https://www.elections.il.gov/campaigndisclosure/ContributionSearchByAllContributions.aspx">Search the State Board of Elections</OutLink>
        </Check>
      </ul>
      {official && <div className="mt-4"><Notice title="Also a member of Congress">{c.name} has a voting record. <a className="font-medium text-blue underline underline-offset-4" href={`#official-${official.id}`}>See votes and attendance</a></Notice></div>}
    </section>
  )
}
