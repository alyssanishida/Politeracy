import type { BallotData, BallotMeasure, Candidate, Office } from '../data/types'

/** Where the candidates in one race split the most, among those with a position we can cite. Everyone else is listed too. */
export function biggestSplits(b: BallotData, running: Candidate[], count = 3) {
  return b.issues.flatMap((issue) => {
    const known = running.flatMap((c) => b.positions.filter((p) => p.candidate_id === c.id && p.issue_id === issue.id).map((p) => ({ c, value: p.spectrum_value })))
    const names = (test: (value: number) => boolean) => known.filter((k) => test(k.value)).map((k) => k.c)
    const [agree, neutral, disagree] = [names((v) => v > 6), names((v) => v >= 5 && v <= 6), names((v) => v < 5)]
    if (!agree.length || !disagree.length) return []
    return [{ issue, agree, neutral, disagree, unknown: running.filter((c) => !known.some((k) => k.c === c)), split: Math.min(agree.length, disagree.length) }]
  }).sort((x, y) => y.split - x.split || x.issue.sort_order - y.issue.sort_order).slice(0, count)
}

export function ballotItems(b: BallotData): (Office | BallotMeasure)[] {
  return [...b.offices.filter((o) => o.election_id), ...b.measures].sort((x, y) => x.ballot_order - y.ballot_order)
}
export const isMeasure = (item: Office | BallotMeasure): item is BallotMeasure => 'letter' in item

/** The words shown on one quick card, used to estimate how long it takes. */
export function quickText(b: BallotData, item: Office | BallotMeasure) {
  if (isMeasure(item)) return `${item.title} ${item.summary} ${item.yes_effect} ${item.no_effect}`
  const running = b.candidates.filter((c) => c.office_id === item.id)
  return [item.name, item.what_it_does, ...running.map((c) => `${c.name} ${c.occupation}`), ...biggestSplits(b, running).flatMap((d) => [d.issue.statement, ...running.map((c) => c.name)])].join(' ')
}

/** A plain-text copy of someone's marks, to write down or print. */
export function notesText(b: BallotData, marks: Record<string, string>) {
  return ['My ballot notes (PoLiteracy)', ...ballotItems(b).map((item) => {
    const mark = marks[item.id]
    const choice = !mark || mark === 'undecided' ? 'Not decided' : isMeasure(item) ? mark.toUpperCase() : b.candidates.find((c) => c.id === mark)?.name ?? 'Not decided'
    return `${isMeasure(item) ? `Question ${item.letter} (${item.title})` : `${item.name}, ${item.area}`}: ${choice}`
  })].join('\n')
}
