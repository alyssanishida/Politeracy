import { localUser } from '../localUser'
import type { Repository } from '../repository'
import type { BallotData, Candidate, Office } from '../types'
import { CANDIDATES } from './candidates'
import { CHICAGO, ELECTION, isChicagoZip, OFFICES } from './elections'
import { GROUP_FACTS } from './groups'
import { GLOSSARY, GUIDE } from './guide'
import { ISSUES, POSITIONS } from './issues'
import { MEASURES } from './measures'
import { SRC } from './sources'
import { STATE_CODES } from './states'
import { stateBallot, wardView, withLocal, zipFrom } from '../place'

export const chicagoBallot = (zip: string, ward: string | null): BallotData => {
  const base = stateBallot(zip)
  const seen = wardView(OFFICES as Office[], CANDIDATES as Candidate[], ward)
  return {
    ...base, place: { ...CHICAGO, zip }, ward, election: ELECTION, ...seen, positions: POSITIONS, key_votes: [], ratings: [], guide: GUIDE,
    glossary: GLOSSARY, measures: MEASURES, issues: ISSUES, group_facts: GROUP_FACTS,
    sources: [...new Map([...Object.values(SRC), ...base.sources].map((s) => [s.url, s])).values()],
  }
}

export const COVERAGE = {
  place: 'Chicago', zip: '60601', election_day: ELECTION.election_day, year: ELECTION.election_day.slice(0, 4), mayor: CANDIDATES.filter((c) => c.office_id === 'mayor').length,
  candidates: CANDIDATES.length, states: STATE_CODES.length, /** Counted from zips.json and congress.json. A test keeps them right. */ zips: 33642, members: 536, sources: Object.keys(SRC).length,
}

/** Real U.S. data that ships with the app: full ballots for Chicago, voting rules for every state. */
export const bundledRepository: Repository = {
  mode: 'bundled',
  auth: null,
  ask: null,
  async findBallot(input, ward) {
    const zip = zipFrom(input)
    return withLocal(isChicagoZip(zip) ? chicagoBallot(zip, ward) : stateBallot(zip))
  },
  loadUser: localUser.load,
  saveUser: localUser.save,
  deleteUser: localUser.clear,
}
