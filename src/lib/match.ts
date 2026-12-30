import type { BallotData, CandidatePosition, Issue, Official } from '../data/types'
import { KEY_ISSUES, RECORD, castVotes } from '../data/us/congress'
import { alignment, type Alignment } from './alignment'

export interface QuizSet { id: 'nation' | 'city'; name: string; intro: string; issues: Issue[] }

const NATIONAL: Issue[] = KEY_ISSUES.map((k, i) => ({ id: k.id, name: k.name, statement: k.statement, plain: k.plain, sort_order: i + 1 }))

/** The questions one person can answer. Everyone gets the national set, and a place with a full ballot adds its own. */
export function quizSets(b: BallotData): QuizSet[] {
  const nation: QuizSet = { id: 'nation', name: 'Congress', intro: 'Each statement comes from a real vote in Congress. We compare your answer with how your own members voted.', issues: NATIONAL }
  if (!b.issues.length) return [nation]
  return [{ id: 'city', name: `Mayor of ${b.place.city}`, intro: 'Every statement is word for word from a survey that Chicago Explainer sent to the campaigns for mayor.', issues: [...b.issues].sort((x, y) => x.sort_order - y.sort_order) }, nation]
}

/** Turns real votes into places on the 1 to 10 scale. A vote is only yes or no, so it counts as 10 or 1. */
export const votePositions = (o: Official): CandidatePosition[] => castVotes(o).flatMap((v) => v.agrees === null ? [] : [{
  candidate_id: o.id, issue_id: v.issue.id, spectrum_value: v.agrees ? 10 : 1,
  summary: `Voted ${v.vote} on the ${v.issue.bill}. A yes vote was to ${v.issue.yes_meant}.`, source_url: v.roll.url, also: [RECORD.voteview.url],
}])

export interface Match { id: string; name: string; to: string; line: string; order: number; positions: CandidatePosition[]; result: Alignment }
export interface MatchGroup { set: QuizSet; title: string; people: Match[]; answered: number }

/** Everyone we can compare with this person's answers, in a set order that has nothing to do with the score. */
export function matchGroups(b: BallotData, quiz: Record<string, number>, weights: Record<string, number>): MatchGroup[] {
  return quizSets(b).map((set) => {
    const answers = Object.fromEntries(set.issues.filter((i) => quiz[i.id] !== undefined).map((i) => [i.id, quiz[i.id]]))
    const person = (id: string, name: string, to: string, line: string, order: number, positions: CandidatePosition[]): Match => ({ id, name, to, line, order, positions, result: alignment(answers, positions, weights) })
    const people = set.id === 'city'
      ? b.candidates.filter((c) => c.office_id === 'mayor').sort((x, y) => x.ballot_order - y.ballot_order).map((c, i) => person(c.id, c.name, `candidate-${c.id}`, c.occupation, i, b.positions.filter((p) => p.candidate_id === c.id)))
      : [...(b.local?.officials ?? []).map((o) => ({ o, line: `${o.office}, ${o.area}` })), ...(b.local?.running ?? []).map(({ official: o, race }) => ({ o, line: `${o.office}, ${o.area}. Running for ${race}` }))]
          .map(({ o, line }, i) => person(o.id, o.name, `official-${o.id}`, line, i, votePositions(o)))
    return { set, title: set.id === 'city' ? set.name : 'Your members of Congress', people, answered: Object.keys(answers).length }
  })
}

/** Ballot order unless the person asks for closest first. People with no score go last, still in order. */
export const sortMatches = (people: Match[], closest: boolean) => (closest ? [...people].sort((x, y) => (y.result.percent ?? -1) - (x.result.percent ?? -1) || x.order - y.order) : people)

/** Splits the shared issues into close matches and clear differences. 67% is within 3 steps on the scale. */
export function reasons({ issues }: Alignment) {
  const byMatch = [...issues].sort((a, b) => b.match - a.match)
  return { same: byMatch.filter((i) => i.match >= 66), between: byMatch.filter((i) => i.match < 66 && i.match > 40), apart: byMatch.filter((i) => i.match <= 40).reverse() }
}
