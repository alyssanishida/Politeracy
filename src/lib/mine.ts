import type { BallotData } from '../data/types'
import { toDay } from './dates'
import { ballotItems, isMeasure } from './quick'

export interface MyDate { day: string; title: string; text: string; urls: string[]; to?: string }

/** Every date that matters for one location, soonest first. Past dates drop off. */
export function myDates(b: BallotData, today = toDay(new Date())): MyDate[] {
  const e = b.election
  const list: MyDate[] = []
  if (e) {
    const n = e.date_notes
    list.push(
      { day: e.early_voting_start, title: 'Early voting starts', text: n.early_voting_start ?? '', urls: e.source_urls, to: 'map' },
      { day: e.registration_deadline, title: 'Last day to register with a paper form', text: n.registration_deadline ?? '', urls: e.source_urls },
      { day: e.mail_request_deadline, title: 'Last day to ask for a mail ballot', text: n.mail_request_deadline ?? '', urls: e.source_urls },
      { day: e.election_day, title: `Election Day: ${e.name}`, text: `${n.election_day ?? ''} ${n.mail_return_deadline ? `Mail ballots: ${n.mail_return_deadline}` : ''}`.trim(), urls: e.source_urls, to: 'dashboard' },
    )
    if (e.runoff_day) list.push({ day: e.runoff_day, title: 'Runoff election, if needed', text: 'If no one gets more than half the votes in a race, the top two meet again.', urls: e.source_urls })
  }
  for (const r of b.local?.races ?? []) for (const s of r.stages) list.push({ day: s.day, title: `${s.name}: ${r.name}, ${r.area}`, text: r.note.replace(/ ?Names are in .*$/, ''), urls: r.source_urls })
  for (const m of b.measures) if (m.state) list.push({ day: m.vote_day, title: `Vote on Question ${m.letter}: ${m.title}`, text: m.status || m.summary, urls: m.sources, to: m.id })
  for (const u of b.upcoming) if (!list.some((x) => x.day === u.election_day)) list.push({ day: u.election_day, title: u.name, text: u.note, urls: [u.source_url, ...(u.also ?? [])] })
  return list.filter((d) => d.day >= today).sort((x, y) => x.day.localeCompare(y.day))
}

export interface MyRace { id: string; name: string; area: string; note: string; urls: string[]; compare: string | null; people: { name: string; detail: string; to?: string }[]; by_ward: boolean }
const PARTY: Record<string, string> = { D: 'Democrat', R: 'Republican', I: 'Independent' }

/** Races on the ballot first, then the ones still taking shape. */
export function myRaces(b: BallotData): MyRace[] {
  const now = !b.election ? [] : ballotItems(b).flatMap((o) => {
    if (isMeasure(o)) return []
    const running = b.candidates.filter((c) => c.office_id === o.id).sort((x, y) => x.ballot_order - y.ballot_order)
    return [{
      id: o.id, name: o.name, area: o.area, note: 'In ballot order.', urls: [b.election!.ballot_source_url], by_ward: o.by_ward && !b.ward, compare: running.length > 1 && running.some((c) => c.background) ? `compare-${o.id}` : null,
      people: running.map((c) => ({ name: c.name, detail: [c.occupation, c.incumbent ? 'holds this office now' : ''].filter(Boolean).join(', '), to: `candidate-${c.id}` })),
    }]
  })
  const congress = new Map(b.local?.running.map((r) => [r.official.name, `official-${r.official.id}`]))
  return [...now, ...(b.local?.races ?? []).map((r) => ({
    id: r.id, name: r.name, area: r.area, note: r.note, urls: r.source_urls, compare: null, by_ward: false,
    people: r.people.map((p) => ({ name: p.name, detail: [p.job, p.party && PARTY[p.party]].filter(Boolean).join('. '), to: congress.get(p.name) })),
  }))]
}
