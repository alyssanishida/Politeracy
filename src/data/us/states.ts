import type { Source, StateRules, UpcomingElection } from '../types.ts'
import { nextFederalElection, toDay } from '../../lib/dates.ts'
import { SRC } from './sources.ts'
import { ZIP_EXCEPTIONS, ZIP_RUNS, ZIP_SPLIT } from './zips.ts'

type Id = keyof typeof ID_TEXT
type Mail = keyof typeof MAIL_TEXT
const ID_TEXT = {
  photo: 'You must show photo ID. Without it, you may get a provisional ballot and need to take more steps for it to count.',
  photoAsked: 'You will be asked for photo ID. If you don’t have it, there is another way to vote, such as signing a statement.',
  id: 'You must show ID, but it does not need a photo. Without it, you may get a provisional ballot and need to take more steps for it to count.',
  idAsked: 'You will be asked for ID. It does not need a photo. If you don’t have it, there is another way to vote.',
  none: 'Most voters do not need to show ID at the polls. Some first-time voters may be asked for it.',
}
const MAIL_TEXT = {
  all: 'The state mails a ballot to every registered voter. You don’t need to ask for one.',
  any: 'Any registered voter can ask for a mail ballot. You don’t need a reason.',
  excuse: 'You can vote by mail only if you have a reason the state accepts. Check the list on the state site.',
}
const SAME_DAY = ' You can also register in person on Election Day.'

/** [state, registration cutoff in days or a full sentence, can register on Election Day, ID rule, mail rule, official site] */
const ROWS: Record<string, [string, number | string, boolean, Id, Mail, string]> = {
  AL: ['Alabama', 15, false, 'photoAsked', 'excuse', 'www.sos.alabama.gov/alabama-votes'],
  AK: ['Alaska', 30, false, 'idAsked', 'any', 'www.elections.alaska.gov'],
  AZ: ['Arizona', 29, false, 'id', 'any', 'azsos.gov/elections'],
  AR: ['Arkansas', 30, false, 'photo', 'excuse', 'www.sos.arkansas.gov/elections'],
  CA: ['California', 15, true, 'none', 'all', 'www.sos.ca.gov/elections'],
  CO: ['Colorado', 8, true, 'idAsked', 'all', 'www.sos.state.co.us/pubs/elections/'],
  CT: ['Connecticut', 'Our two sources give different cutoffs. To be safe, register at least 18 days before Election Day, and check the state site.', true, 'idAsked', 'excuse', 'portal.ct.gov/sots'],
  DE: ['Delaware', 24, false, 'idAsked', 'excuse', 'elections.delaware.gov'],
  DC: ['District of Columbia', 21, true, 'none', 'any', 'www.dcboe.org'],
  FL: ['Florida', 29, false, 'photoAsked', 'any', 'dos.myflorida.com/elections/'],
  GA: ['Georgia', 29, false, 'photo', 'any', 'sos.ga.gov'],
  HI: ['Hawaii', 10, true, 'none', 'all', 'elections.hawaii.gov'],
  ID: ['Idaho', 11, true, 'photoAsked', 'any', 'voteidaho.gov'],
  IL: ['Illinois', 'Register at least 28 days before Election Day, or 16 days before if you do it online.', true, 'none', 'any', 'www.elections.il.gov'],
  IN: ['Indiana', 29, false, 'photo', 'excuse', 'indianavoters.in.gov'],
  IA: ['Iowa', 15, true, 'id', 'any', 'voterready.iowa.gov'],
  KS: ['Kansas', 21, false, 'photo', 'any', 'sos.ks.gov/elections/elections.html'],
  KY: ['Kentucky', 29, false, 'photoAsked', 'excuse', 'elect.ky.gov'],
  LA: ['Louisiana', 'Register at least 30 days before Election Day. If you do it online, our two sources say 20 or 21 days.', false, 'photoAsked', 'excuse', 'www.sos.la.gov/ElectionsAndVoting'],
  ME: ['Maine', 21, true, 'none', 'any', 'www.maine.gov/sos'],
  MD: ['Maryland', 21, true, 'none', 'any', 'elections.maryland.gov'],
  MA: ['Massachusetts', 10, false, 'none', 'any', 'www.mass.gov/topics/voting'],
  MI: ['Michigan', 15, true, 'photoAsked', 'any', 'www.michigan.gov/sos'],
  MN: ['Minnesota', 21, true, 'none', 'any', 'www.sos.state.mn.us/elections-voting/'],
  MS: ['Mississippi', 30, false, 'photo', 'excuse', 'www.sos.ms.gov/yall-vote'],
  MO: ['Missouri', 27, false, 'photoAsked', 'excuse', 'www.sos.mo.gov/elections/goVoteMissouri'],
  MT: ['Montana', 'Our two sources give different cutoffs. To be safe, register at least 30 days before Election Day, and check the state site.', false, 'photoAsked', 'any', 'sosmt.gov/elections/'],
  NE: ['Nebraska', 'Register at least 18 days before Election Day online or by mail, or 11 days before in person.', false, 'photoAsked', 'any', 'sos.nebraska.gov'],
  NV: ['Nevada', 'Register at least 28 days before Election Day by mail. You can sign up later online or in person.', true, 'none', 'all', 'www.nvsos.gov/sos/elections'],
  NH: ['New Hampshire', 'The cutoff is 6 to 13 days before Election Day. It depends on your town.', true, 'photo', 'excuse', 'www.sos.nh.gov/elections/voters'],
  NJ: ['New Jersey', 21, false, 'none', 'any', 'www.nj.gov/state/elections/'],
  NM: ['New Mexico', 'Register at least 28 days before Election Day. Same-day sign-up is open for statewide elections.', false, 'none', 'any', 'www.sos.nm.gov'],
  NY: ['New York', 10, false, 'none', 'any', 'elections.ny.gov'],
  NC: ['North Carolina', 'Register at least 25 days before Election Day. After that, you can sign up in person during early voting, but not on Election Day.', false, 'photo', 'any', 'www.ncsbe.gov/voting'],
  ND: ['North Dakota', 'North Dakota has no voter registration. Bring ID that shows where you live.', false, 'id', 'any', 'vip.sos.nd.gov'],
  OH: ['Ohio', 'Our two sources say 29 or 30 days before Election Day. To be safe, register at least 30 days before.', false, 'photo', 'any', 'www.ohiosos.gov/elections/voters/'],
  OK: ['Oklahoma', 25, false, 'idAsked', 'any', 'oklahoma.gov/elections'],
  OR: ['Oregon', 21, false, 'none', 'all', 'sos.oregon.gov/voting-elections/'],
  PA: ['Pennsylvania', 15, false, 'none', 'any', 'www.votespa.com'],
  RI: ['Rhode Island', 30, false, 'photoAsked', 'any', 'vote.sos.ri.gov'],
  SC: ['South Carolina', 30, false, 'photoAsked', 'excuse', 'scvotes.gov'],
  SD: ['South Dakota', 15, false, 'photoAsked', 'any', 'sdsos.gov/elections-voting/'],
  TN: ['Tennessee', 30, false, 'photo', 'excuse', 'govotetn.com'],
  TX: ['Texas', 30, false, 'photoAsked', 'excuse', 'www.votetexas.gov'],
  UT: ['Utah', 11, true, 'idAsked', 'all', 'vote.utah.gov'],
  VT: ['Vermont', 'You can register any day, up to and on Election Day.', false, 'none', 'all', 'sos.vermont.gov/elections/'],
  VA: ['Virginia', 11, true, 'idAsked', 'any', 'www.elections.virginia.gov'],
  WA: ['Washington', 'Register at least 8 days before Election Day online or by mail. In person, you can sign up through Election Day.', false, 'idAsked', 'all', 'www.sos.wa.gov/elections/'],
  WV: ['West Virginia', 21, false, 'photoAsked', 'excuse', 'sos.wv.gov'],
  WI: ['Wisconsin', 'Register at least 20 days before Election Day online or by mail, or by the Friday before in person.', true, 'photo', 'any', 'myvote.wi.gov'],
  WY: ['Wyoming', 'Our two sources give different cutoffs. To be safe, register at least 15 days before Election Day, and check the state site.', true, 'id', 'any', 'sos.wyo.gov/Elections/'],
}
const NO_EARLY = ['AL', 'MS', 'NH']
/** States where our sources sort the ID law in different ways. Photo ID works under every version. */
const ID_DIFFERS = ['AL', 'IA', 'KY', 'NH', 'WV', 'WY']

export function stateRules(code: string): { rules: StateRules; office: Source } {
  const [name, cutoff, sameDay, id, mail, site] = ROWS[code]
  const office: Source = { url: `https://${site}`, title: `${name} voter information`, publisher: `${name} election office`, kind: 'Election office', checked_on: '2026-12-29' }
  return {
    office,
    rules: {
      code, name, office_url: office.url,
      rules: [
        { title: 'Register', text: (typeof cutoff === 'number' ? `Register at least ${cutoff} days before Election Day.` : cutoff) + (sameDay ? SAME_DAY : ''), source_url: SRC.deadlines.url, also: [SRC.vaDeadlines.url] },
        { title: 'Bring ID', text: ID_DIFFERS.includes(code) ? 'You will be asked for ID. Our sources differ on how strict this law is, so bring photo ID to be safe.' : ID_TEXT[id], source_url: SRC.voterId.url, also: [SRC.wikiId.url] },
        { title: 'Vote by mail', text: code === 'VT' ? 'The state mails a ballot to every registered voter for general elections. For other elections, any voter can ask for one.' : code === 'DC' ? 'Any registered voter can vote by mail. Our sources differ on whether D.C. mails a ballot to everyone, so check if you need to ask.' : MAIL_TEXT[mail], source_url: SRC.absentee.url, also: [SRC.vaMail.url] },
        { title: 'Vote early in person', text: NO_EARLY.includes(code) ? 'The state does not offer early voting in person to all voters.' : code === 'ND' ? 'Each county decides where and when to offer early voting in person. Check with yours.' : 'Voters can cast a ballot in person before Election Day. Days and places vary.', source_url: SRC.earlyStates.url, also: [SRC.earlyNcsl.url] },
      ],
    },
  }
}
export const STATE_CODES = Object.keys(ROWS)

const LATER: (UpcomingElection & { states: string[] })[] = [
  { states: ['LA'], name: 'Louisiana governor and state offices', election_day: '2027-10-09', note: 'If no one gets more than half, a runoff follows on November 20.', source_url: SRC.governors.url, also: [SRC.calendar2027.url] },
  { states: ['KY', 'MS'], name: 'Governor and state offices', election_day: '2027-11-02', note: 'Voters pick a governor. Primaries come earlier in the year.', source_url: SRC.governors.url, also: [SRC.calendar2027.url] },
  { states: ['NJ', 'VA'], name: 'State legislature', election_day: '2027-11-02', note: 'Voters pick state lawmakers. Primaries come earlier in the year.', source_url: SRC.year2027.url, also: [SRC.calendar2027.url] },
]
export function upcomingFor(code: string, today = toDay(new Date())): UpcomingElection[] {
  return [
    ...LATER.filter((e) => e.states.includes(code) && e.election_day >= today).map(({ states: _states, ...e }) => e),
    { name: 'Federal general election', election_day: nextFederalElection(today), note: 'Held across the country on the same day. Primaries come earlier in the year.', source_url: SRC.federal.url, also: [SRC.federalDate.url] },
  ]
}

const runs = ZIP_RUNS.split(' ').map((r) => [r.slice(0, 3), r.slice(3)])
const split = new Map(ZIP_SPLIT.split(' ').map((s) => [s.slice(0, 5), s.slice(5).match(/../g)!]))
/** The state for a ZIP code, any other states it touches, and '' when the ZIP is not in a state. */
export function stateForZip(zip: string): { code: string; also: string[] } {
  const code = ZIP_EXCEPTIONS[zip] ?? runs.findLast(([from]) => from <= zip.slice(0, 3))?.[1] ?? ''
  return { code, also: (split.get(zip) ?? []).filter((s) => s !== code) }
}
export const stateName = (code: string) => ROWS[code][0]
