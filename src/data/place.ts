import { NATIONAL_FACTS } from './us/groups.ts'
import { GLOSSARY } from './us/guide.ts'
import { LOCAL_SOURCES, loadLocal } from './us/local.ts'
import { STATE_MEASURES, stateMeasures } from './us/measures.ts'
import { SRC } from './us/sources.ts'
import { stateForZip, stateName, stateRules, upcomingFor } from './us/states.ts'
import type { BallotData, Candidate, Office } from './types.ts'

/** A lookup problem the person can fix, with a message to show them. */
export class LookupError extends Error {}

/** Finds the ZIP in "12345 Main St, Chicago, IL 60601". A lone number before a street name is a house number, not a ZIP. */
export function zipFrom(input: string) {
  const text = input.trim()
  const zip = text.match(/\b\d{5}(?=(-\d{4})?\b)/g)?.at(-1)
  if (!zip || (/^\d{5}\s+\D/.test(text) && text.match(/\b\d{5}\b/g)!.length === 1)) throw new LookupError('Please include your 5-digit ZIP code.')
  return zip
}

/** What we can show for any U.S. ZIP code: the state's voting rules and the next elections. */
export function stateBallot(zip: string): BallotData {
  const { code, also } = stateForZip(zip)
  if (code === 'PR' || ['008', '969'].includes(zip.slice(0, 3))) throw new LookupError('We don’t have voting rules for U.S. territories yet. Visit vote.gov to find your election office.')
  if (/^(09|340|96[2-6])/.test(zip)) throw new LookupError('That is a military mail code. Use the ZIP code of the place in the U.S. where you are registered.')
  if (!code) throw new LookupError('We could not find that ZIP code. Please check the number.')
  const { rules, office } = stateRules(code)
  return {
    place: { zip, city: '', county: '', state: rules.name, wards: 0 }, ward: null, rules, also_in: also.map(stateName), election: null, upcoming: upcomingFor(code),
    offices: [], candidates: [], positions: [], key_votes: [], ratings: [], guide: [], glossary: GLOSSARY, measures: stateMeasures(code), issues: [], local: null, group_facts: NATIONAL_FACTS,
    sources: [office, ...also.map((c) => stateRules(c).office), ...Object.values(SRC), ...LOCAL_SOURCES],
  }
}

/** Adds who represents this ZIP code and which races are coming. This data is large, so it loads only when it is needed. */
export const withLocal = async (b: BallotData): Promise<BallotData> => ({ ...b, local: await loadLocal(b.place.zip) })

/** Every question in the app that is not on this person’s ballot. */
export const otherMeasures = (b: BallotData) => STATE_MEASURES.filter((m) => !b.measures.some((x) => x.id === m.id))

/** Only one ward's council race is on a person's ballot. Until they pick a ward, the race has no names. */
export function wardView(offices: Office[], candidates: Candidate[], ward: string | null) {
  return {
    offices: offices.map((o) => (o.by_ward && ward ? { ...o, area: `City Council, Ward ${ward}` } : o)),
    candidates: candidates.filter((c) => c.ward === null || c.ward === ward),
  }
}
