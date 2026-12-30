import { DECLINE, asksForAdvice, buildPrompt, readReply, type AssistantReply, type Turn } from '../../supabase/functions/_shared/assistant.ts'
import type { BallotData } from '../data/types'
import { RECORD } from '../data/us/congress'
import { fullDate } from './dates'
import { buildFacts } from './facts'

export type { AssistantReply, Turn }
export { MAX_QUESTION } from '../../supabase/functions/_shared/assistant.ts'
export type Answer = AssistantReply & { by: 'ai' | 'app' | 'rule' }

/** Other names people use for an office. */
const OFFICE_WORDS: Record<string, RegExp> = { mayor: /\bmayor/, clerk: /\bclerk/, treasurer: /\btreasurer/, alderperson: /\balder(man|person|woman)|city council|\bcouncil/, 'school-board': /school board|board of education/, 'county-board': /county (board|commission)/, 'state-house': /state rep|illinois house/ }

/** Answers from the app's own text when no AI is connected. */
export function appAnswer(question: string, b: BallotData): AssistantReply {
  const q = question.toLowerCase()
  const has = (word: string) => new RegExp(`(^|[^a-z])${word.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^a-z])`).test(q)
  const measure = b.measures.find((m) => new RegExp(`\\b(measure|question|referendum)\\s+${m.letter}\\b`, 'i').test(question)) ?? b.measures.find((m) => has(m.title))
  if (measure) return { text: `${measure.summary}\n\nA YES vote: ${measure.yes_effect}\n\nA NO vote: ${measure.no_effect}`, source_urls: [measure.sources[0]] }

  const word = /\b(what is|what's|what does|define|mean)\b/.test(q) ? b.glossary.find((g) => [g.term, ...g.aliases].some((t) => has(t))) : undefined
  if (word && !b.offices.some((o) => has(o.name))) return { text: `${word.term}: ${word.meaning}`, source_urls: [word.source_url] }

  const last = (name: string) => name.replace(/ Jr\.$/, '').split(' ').at(-1)!
  const candidate = b.candidates.find((c) => has(c.name)) ?? b.candidates.find((c) => has(last(c.name)))
  if (candidate) {
    const words = (s: string) => s.toLowerCase().split(/\W+/).filter((w) => w.length > 3)
    const issue = b.issues.find((i) => words(i.name).some((w) => q.includes(w.replace(/s$/, ''))))
    if (issue) {
      const p = b.positions.find((x) => x.candidate_id === candidate.id && x.issue_id === issue.id)
      return p ? { text: `${candidate.name} on ${issue.name.toLowerCase()}: ${p.summary}`, source_urls: [p.source_url] } : { text: `We found no public position from ${candidate.name} on ${issue.name.toLowerCase()}.`, source_urls: [] }
    }
    if (!candidate.background) return { text: `${candidate.name} is on the ballot, but we do not have a full profile yet.`, source_urls: [candidate.source_url] }
    return { text: `${candidate.background} See the full profile for positions and funding.`, source_urls: [candidate.source_url] }
  }
  const office = [...b.offices].sort((x, y) => y.name.length - x.name.length).find((o) => has(o.name) || OFFICE_WORDS[o.id]?.test(q))
  if (office) return { text: `${office.what_it_does}\n\n${office.daily_life.map((d) => `${d.topic}: ${d.text}`).join('\n')}`, source_urls: [office.source_url] }

  const l = b.local
  const official = l?.officials.find((o) => has(o.name)) ?? l?.officials.find((o) => has(last(o.name)))
  if (official) return { text: `${official.name} is in the ${official.office} for ${official.area}. ${official.note || `In this office since ${official.since}.`} Open Candidates to see votes and integrity checks.`, source_urls: [RECORD.members.url] }
  if (l && /\b(represent|congress|senat|governor)/.test(q)) return { text: [...l.officials.map((o) => `${o.name}: ${o.office}, ${o.area}`), ...(l.governor ? [`${l.governor.name}: Governor, ${b.rules.name}`] : [])].join('\n'), source_urls: [RECORD.members.url, ...(l.governor?.source_urls.slice(0, 1) ?? [])] }
  const race = l?.races.find((r) => has(r.name) || r.people.some((p) => has(p.name) || has(last(p.name))))
  if (race) return { text: `${race.name}, ${race.area}. ${race.stages.map((s) => `${s.name}: ${fullDate(s.day)}`).join('. ')}.${race.people.length ? ` Running: ${race.people.map((p) => p.name).join(', ')}.` : ''} ${race.note}`, source_urls: [race.source_urls[0]] }

  const rule = [[/\b(id|identification|license)\b/, 1], [/\b(mail|absentee)\b/, 2], [/\bearly\b/, 3], [/\b(when|date|deadline|register|registration)\b/, 0]] as const
  const e = b.election
  if (e && /\b(where|polling|drop ?box|location)\b/.test(q)) return { text: e.polling_places.map((p) => `${p.kind}: ${p.name}. ${p.address} ${p.hours}.`).join('\n\n'), source_urls: [e.lookup_url] }
  if (!e || /\bid\b/.test(q)) {
    const found = rule.find(([words]) => words.test(q))
    if (found) return { text: `${b.rules.name}: ${b.rules.rules[found[1]].text}`, source_urls: [b.rules.rules[found[1]].source_url] }
  }
  if (e && /\b(when|date|deadline|register|registration|mail|early|absentee)\b/.test(q)) return { text: `Election Day is ${fullDate(e.election_day)}. Register by ${fullDate(e.registration_deadline)}. ${e.date_notes.registration_deadline ?? ''} Vote early from ${fullDate(e.early_voting_start)} to ${fullDate(e.early_voting_end)}. Ask for a mail ballot by ${fullDate(e.mail_request_deadline)}.`, source_urls: [e.source_urls[0]] }
  return { text: 'I don’t have an answer for that in this app. Try asking about a measure, a candidate, an office, or a date. Your election office can help with anything else.', source_urls: [] }
}

/** Sends the rules, the facts, and the chat to an AI and returns its JSON. */
export type AskModel = (input: { system: string; turns: Turn[] }) => Promise<unknown>
/** Runs on a server that builds its own facts, such as the Supabase function. */
export type AskServer = (input: { question: string; history: Turn[]; zip: string; ward: string | null }) => Promise<AssistantReply>

export async function answer(question: string, history: Turn[], ballot: BallotData, ai: { model?: AskModel | null; server?: AskServer | null }): Promise<Answer> {
  if (asksForAdvice(question)) return { text: DECLINE, source_urls: [], by: 'rule' }
  if (ai.server) return { ...(await ai.server({ question, history, zip: ballot.place.zip, ward: ballot.ward })), by: 'ai' }
  if (ai.model) {
    const { system, urls } = buildPrompt(buildFacts(ballot))
    return { ...readReply(await ai.model({ system, turns: [...history, { role: 'user', content: question }] }), urls), by: 'ai' }
  }
  return { ...appAnswer(question, ballot), by: 'app' }
}
