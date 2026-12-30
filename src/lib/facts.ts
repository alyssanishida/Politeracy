import type { Fact } from '../../supabase/functions/_shared/assistant.ts'
import type { BallotData } from '../data/types.ts'
import { PARTY, RECORD, castVotes } from '../data/us/congress.ts'
import { fullDate } from './dates.ts'

/** Turns the ballot into the only facts the assistant may use. Quiz answers and personal details are never included. */
export function buildFacts(b: BallotData): Fact[] {
  const facts: Fact[] = []
  const add = (source_url: string, text: string) => facts.push({ text, source_url })
  const e = b.election
  if (e) {
    const n = e.date_notes
    add(e.source_urls[0], `${e.name} (${e.note}): Election Day is ${fullDate(e.election_day)}. ${n.election_day ?? ''} Register by ${fullDate(e.registration_deadline)}. ${n.registration_deadline ?? ''} Early voting runs ${fullDate(e.early_voting_start)} to ${fullDate(e.early_voting_end)}. ${n.early_voting_start ?? ''} Ask for a mail ballot by ${fullDate(e.mail_request_deadline)}. ${n.mail_request_deadline ?? ''} Return it by ${fullDate(e.mail_return_deadline)}. ${n.mail_return_deadline ?? ''}${e.runoff_day ? ` If no one gets more than half, a runoff is ${fullDate(e.runoff_day)}.` : ''}`)
    add(e.ballot_source_url, e.ballot_note)
    for (const p of e.polling_places) add(e.lookup_url, `${p.kind}: ${p.name}. ${p.address} ${p.hours}. ${p.note}`)
  }
  for (const u of b.upcoming) add(u.source_url, `${u.name}: ${fullDate(u.election_day)}. ${u.note}`)
  for (const r of b.rules.rules) add(r.source_url, `${b.rules.name} state rule. ${r.title}: ${r.text}`)
  for (const o of b.offices) add(o.source_url, `${o.name} (${o.area}, ${o.election_id ? 'on this ballot' : 'not on this ballot'}): ${o.what_it_does} Term: ${o.term}. Daily life: ${o.daily_life.map((d) => `${d.topic}: ${d.text}`).join(' ')}`)
  for (const c of b.candidates) {
    const office = b.offices.find((o) => o.id === c.office_id)!
    const now = c.incumbent ? 'Holds the office now.' : 'Does not hold the office now.'
    if (!c.background) { add(c.source_url, `${c.name} is running for ${office.name}, ${office.area}. ${now} ${c.status} The app has no full profile yet.`); continue }
    add(c.source_url, `${c.name} is running for ${office.name}. ${c.party}. Job: ${c.occupation}. ${now} ${c.status} ${c.background} Experience: ${c.experience.map((e) => `${e.role} (${e.years})`).join('; ')}.`)
for (const x of c.record) add(x.source_url, `${c.name}: ${x.text}`)
    if (c.funding) add(c.funding.source_url, `${c.name}'s campaign had $${c.funding.cash.toLocaleString('en-US')} on hand as of ${fullDate(c.funding.as_of)}.`)
    for (const i of b.issues) {
      const p = b.positions.find((x) => x.candidate_id === c.id && x.issue_id === i.id)
      if (p) add(p.source_url, `${c.name} on ${i.name.toLowerCase()}: ${p.summary} Scale for "${i.statement}": ${p.spectrum_value} of 10, where 10 is strongly agree.`)
    }
  }
  for (const v of b.key_votes) add(v.source_url, `${b.candidates.find((c) => c.id === v.candidate_id)!.name} voted ${v.vote} on ${v.title} (${fullDate(v.voted_on)}): ${v.what} ${v.outcome}.`)
  for (const r of b.ratings) add(r.source_url, `${r.group_name}, a group that wants ${r.group_wants.toLowerCase()}, gave ${b.candidates.find((c) => c.id === r.candidate_id)!.name} ${r.score}% in ${r.year}. The score shows agreement with that group.`)
  for (const g of b.guide) add(g.source_url, `How to vote (${g.methods.join(' or ') || 'everyone'}${g.first_time_only ? ', first-time voters' : ''}): ${g.title}. ${g.text}`)
  for (const g of b.glossary) add(g.source_url, `"${g.term}" means: ${g.meaning}`)
  for (const m of b.measures) {
    add(m.sources[0], `Question ${m.letter} (also called a measure), ${m.title} (${m.area}): ${m.summary} YES: ${m.yes_effect} NO: ${m.no_effect} ${m.passes_with}.`)
    add(m.sources.at(-1)!, m.pros.length ? `Question ${m.letter} possible positive effects: ${m.pros.join(' ')} Possible negative effects: ${m.cons.join(' ')}` : `Question ${m.letter}: no published arguments for or against were found.`)
    add(m.who_source ?? m.sources[0], `Question ${m.letter}, who it affects: ${m.who}`)
    add(m.sources[0], `Question ${m.letter}. If it passes: ${m.if_passes.join(' ')} If it does not pass: ${m.if_fails.join(' ')} ${m.status}`)
    for (const v of m.voices) add(v.source_url, `Question ${m.letter}, a view ${v.side} it from ${v.who} (${v.role}): ${v.says}`)
    for (const g of m.groups) add(g.source_url, `Question ${m.letter} and ${g.name.toLowerCase()} (${g.kind === 'reported' ? 'reported' : 'our reading of the wording'}): ${g.text}`)
  }
  const l = b.local
  if (l) {
    for (const o of l.officials) {
      add(RECORD.members.url, `${o.name} (${PARTY[o.party]}) is in the ${o.office} for ${o.area}. ${o.note}${o.missed === null ? '' : ` Missed ${o.missed}% of votes since January 2025.`}`)
      for (const v of castVotes(o)) add(v.roll.url, `${o.name} ${v.vote === 'Missed' ? 'did not vote' : `voted ${v.vote}`} on the ${v.issue.bill}. A yes vote was to ${v.issue.yes_meant}. ${v.roll.result}.`)
    }
    if (l.governor) add(l.governor.source_urls[0], `${l.governor.name} (${PARTY[l.governor.party]}) is governor of ${b.rules.name}. ${l.governor.note}`)
    for (const r of l.races) add(r.source_urls[0], `Coming race: ${r.name}, ${r.area}. ${r.stages.map((s) => `${s.name}: ${fullDate(s.day)}`).join('. ')}. ${r.people.length ? `Running: ${r.people.map((p) => p.name).join(', ')}.` : ''} ${r.note}`)
  }
  return facts
}
