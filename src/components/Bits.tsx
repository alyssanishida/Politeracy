import type { Candidate, GroupFact, ImpactProfile, Office } from '../data/types'
import { SourceLink } from './Source'
import { Terms } from './Terms'

/** First and last initials, without middle names, nicknames, or Jr. */
function initials(name: string) {
  const words = name.split(' ').filter((w) => !/^(“|Jr\.?$)/.test(w))
  return words[0][0] + (words.length > 1 ? words.at(-1)![0] : '')
}

/** Same block for every candidate, so no one gets a better picture or a color. */
export function Monogram({ name, className = 'h-24 w-24 text-5xl' }: { name: string; className?: string }) {
  return (
    <span aria-hidden className={`flex shrink-0 items-center justify-center border border-line rounded-box bg-raised font-medium tracking-tighter ${className}`}>
      {initials(name)}
    </span>
  )
}

export function OfficeExplainer({ office, open = false }: { office: Office; open?: boolean }) {
  return (
    <details open={open} className="group border border-line rounded-box bg-raised">
      <summary className="flex min-h-14 list-none items-center justify-between gap-4 px-4 py-2 text-lg font-semibold [&::-webkit-details-marker]:hidden">
        What does this office do?
        <span aria-hidden className="text-3xl font-semibold leading-none group-open:rotate-45">+</span>
      </summary>
      <div className="border-t border-line bg-panel p-4">
        <p className="max-w-3xl text-lg"><Terms text={office.what_it_does} /> The term is {office.term}.</p>
        <p className="mt-4 font-semibold">How it affects daily life</p>
        <ul className="mt-2 grid grid-cols-[repeat(auto-fit,minmax(min(100%,13rem),1fr))] gap-3">
          {office.daily_life.map((d) => (
            <li key={d.topic} className="border border-line rounded-box p-3"><span className="font-semibold">{d.topic}.</span> {d.text}</li>
          ))}
        </ul>
        <SourceLink url={office.source_url} />
      </div>
    </details>
  )
}

export function candidateLine(c: Candidate) {
  return c.incumbent ? 'Holds this office now.' : 'Does not hold this office now.'
}

const GROUPS = ['income', 'gender', 'race'] as const
const GROUP_NAME = { income: 'Income', gender: 'Gender', race: 'Race' }

/** Matches published group data to the optional details a person entered. */
export function impactRows(facts: GroupFact[], profile: ImpactProfile) {
  return GROUPS.filter((g) => profile[g]).map((group) => ({ group, name: GROUP_NAME[group], value: profile[group], facts: facts.filter((f) => f.group === group && f.value === profile[group]) }))
}
