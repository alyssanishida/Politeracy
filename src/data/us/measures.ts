import type { BallotMeasure } from '../types.ts'
import { ELECTION } from './elections.ts'
import { SRC } from './sources.ts'

const chicago = { election_id: ELECTION.id, level: 'local' as const, area: 'City of Chicago', passes_with: 'Advisory only. The result does not change any law', calculator: null, state: null, vote_day: ELECTION.election_day, status: '' }
const ADVISORY_YES = 'The City Council and the mayor find out that most voters like the idea.'
const ADVISORY_NEXT = 'Nothing changes by itself. The Council would still have to write a plan, find the money, and vote.'

export const MEASURES: BallotMeasure[] = [
  {
    ...chicago, id: 'measure-1', letter: '1', title: 'A monument to music and the arts', ballot_order: 5,
    official_text: 'Should the City create a permanent monument celebrating Chicago’s global contributions to music and the arts?',
    summary: 'This asks if the city should build a lasting monument to Chicago’s music and art. It does not say what it would look like, where it would go, or what it would cost.',
    yes_effect: 'Tells city leaders you want the monument. It does not start the project.',
    no_effect: 'Tells city leaders you do not want the monument. Nothing changes.',
    pros: [], cons: [],
    if_passes: [ADVISORY_YES, ADVISORY_NEXT, 'City leaders would need to pick a place, a design, and a way to pay.'],
    if_fails: ['City leaders find out that most voters do not want it.', 'No monument is planned now, so nothing changes.'],
    voices: [],
    groups: [
      { name: 'Artists and musicians', text: 'The monument would honor their work. The question does not promise them jobs or money.', kind: 'reading', source_url: SRC.list.url },
      { name: 'Taxpayers', text: 'No cost is given. If the city built it, the money would have to come from somewhere.', kind: 'reading', source_url: SRC.list.url },
    ],
    who: 'The question gives no cost and no place. We found no data on who it would affect.', who_source: null,
    sources: [SRC.list.url, SRC.councilVotes.url],
  },
  {
    ...chicago, id: 'measure-2', letter: '2', title: 'A separate lawyer for the City Council', ballot_order: 6,
    official_text: 'Should the Chicago City Council establish and fully fund its own independent legal counsel separate from the City’s Law Department?',
    summary: 'The city’s Law Department now gives legal advice to the City Council. This asks if the Council should hire and pay for its own lawyers. The question does not give a cost.',
    yes_effect: 'Tells city leaders you want the Council to have its own lawyers. It does not hire them.',
    no_effect: 'Tells city leaders you want to keep things as they are. Nothing changes.',
    pros: ['Supporters say it would help the Council work on its own, apart from the mayor.', 'Supporters say voters should get to weigh in.'],
    cons: ['The mayor and the Law Department say the Council can’t do this unless the state allows it.', 'One alderperson warned that a similar plan in 2024 would create more gridlock.'],
    if_passes: [ADVISORY_YES, ADVISORY_NEXT, 'The mayor’s side says state lawmakers would have to act first. Supporters do not all agree.'],
    if_fails: ['City leaders find out that most voters do not want it.', 'The Law Department, which the mayor’s team runs, keeps giving the Council legal advice.'],
    voices: [
      { side: 'for', who: 'Brendan Reilly and Anthony Beale', role: 'City Council members', says: 'The Council should be able to get advice from lawyers who do not work for the mayor.', source_url: SRC.counselHistory.url },
      { side: 'for', who: 'Illinois Policy Institute', role: 'A group that wants lower taxes and smaller government', says: 'One Law Department can’t fairly serve both the mayor and the Council. This group would rather let voters elect the city’s top lawyer.', source_url: SRC.illinoisPolicy.url },
      { side: 'against', who: 'Brandon Johnson', role: 'Mayor of Chicago', says: 'The city can’t set this up by itself. State law would have to change.', source_url: SRC.sunReferenda.url },
      { side: 'against', who: 'Pat Dowell', role: 'City Council member, speaking about a similar plan in 2024', says: 'It could make it harder to get things done.', source_url: SRC.counselHistory.url },
    ],
    groups: [
      { name: 'City Council members', text: 'All 50 would have their own lawyers to ask when they write laws or question the mayor.', kind: 'reading', source_url: SRC.counselRecord.url },
      { name: 'The mayor and the Law Department', text: 'The mayor’s lawyers would no longer be the only ones who advise the Council.', kind: 'reading', source_url: SRC.counselHistory.url },
      { name: 'Taxpayers', text: 'New lawyers cost money. The question does not say how much.', kind: 'reading', source_url: SRC.list.url },
    ],
    who: 'It would most directly affect the 50 Council members and the mayor’s Law Department. We found no data on how it would affect people by income, race, gender, or age.', who_source: SRC.counselHistory.url,
    sources: [SRC.list.url, SRC.counselRecord.url, SRC.sunReferenda.url, SRC.counselHistory.url],
  },
  {
    ...chicago, id: 'measure-3', letter: '3', title: 'Money workers owe the city', ballot_order: 7,
    official_text: 'Should the City of Chicago withhold funding from its sister agencies, namely, the Chicago Public Schools, Chicago Housing Authority, Chicago Park District, City Colleges, and the Chicago Transit Authority, that do not enforce employee debt repayment plans for outstanding debt owed to the City?',
    summary: 'Some people who work for the public schools, the CTA, and other agencies owe the city money. This asks if the city should hold back funds from an agency that does not make its workers pay what they owe.',
    yes_effect: 'Tells city leaders you want them to hold back funds from those agencies. It does not cut any funds.',
    no_effect: 'Tells city leaders you do not want them to hold back funds for this reason. Nothing changes.',
    pros: ['City and agency workers owed at least $23.5 million in early 2026. More payment plans could bring more of it in.'],
    cons: ['These agencies run schools, trains, buses, parks, and housing. Holding back funds could affect those services.'],
    if_passes: [ADVISORY_YES, ADVISORY_NEXT, 'If the city did act, agencies might push more workers into payment plans to protect their funds.'],
    if_fails: ['City leaders find out that most voters do not want funds held back for this reason.', 'Workers still owe the money. The city can still try to collect it in other ways.'],
    voices: [],
    groups: [
      { name: 'Public school workers', text: 'They owed nearly $10 million in early 2026, the most of any group.', kind: 'reported', source_url: SRC.debt.url },
      { name: 'CTA workers', text: 'They owed nearly $9 million in early 2026.', kind: 'reported', source_url: SRC.debt.url },
      { name: 'Students, riders, and public housing residents', text: 'They use the services these agencies run. If funds were held back, those services could shrink.', kind: 'reading', source_url: SRC.list.url },
      { name: 'Mostly Black, lower-income neighborhoods', text: 'Reporters found that car boots for unpaid tickets fall hardest on parts of the South Side and West Side. We found no data on where the workers who owe money live.', kind: 'reported', source_url: SRC.bootsWbez.url },
    ],
    who: 'At least 13,000 city and agency workers owed money in early 2026. About $7 million was being paid back through plans.', who_source: SRC.debt.url,
    sources: [SRC.list.url, SRC.councilVotes.url, SRC.debt.url, SRC.bootsWbez.url, SRC.propublica.url],
  },
]

/** Statewide questions set for 2027 that at least two sources report. */
export const STATE_MEASURES: BallotMeasure[] = [
  {
    id: 'measure-ok-848', election_id: 'ok-2027', letter: '848', title: 'A meeting to rewrite the state constitution', level: 'state', area: 'State of Oklahoma', ballot_order: 1, state: 'OK', vote_day: '2027-04-06', calculator: null,
    passes_with: 'It passes with more than half the votes',
    status: 'This question could still be taken off the ballot. A lawsuit says the governor did not have the power to call this vote. The Oklahoma Supreme Court heard the case on December 7, 2026. We found no ruling as of December 21.',
    official_text: 'Shall the Legislature call a Constitutional Convention to propose alterations, revisions, or amendments to the present Constitution, or to propose a new Constitution?',
    summary: 'A constitution is the main rule book for a state. This asks if Oklahoma should hold a big meeting to suggest changes to its rule book, or write a new one. Voters would get to vote again on any changes.',
    yes_effect: 'Says you want the state to hold the meeting. It does not change the rule book yet.',
    no_effect: 'Says you do not want the meeting. The rule book stays the same.',
    pros: ['Voters could get changes that lawmakers will not pass.', 'The state constitution says voters should be asked this at least every 20 years. The last time was 1970.'],
    cons: ['No one knows yet what the meeting would change, or who would be in the room.', 'Money and special interests could shape who gets picked to attend.'],
    if_passes: ['State lawmakers would pass a law that sets up the meeting and says how people are picked.', 'The people picked would meet and write their ideas for changes.', 'Those ideas would go back to voters. Nothing changes unless voters say yes a second time.'],
    if_fails: ['There is no meeting. The state constitution stays as it is.', 'Lawmakers and voters can still change it one question at a time, as they do now.'],
    voices: [
      { side: 'for', who: 'Kevin Stitt', role: 'Governor of Oklahoma, who called the vote', says: 'The constitution says voters must get this choice every 20 years, and it has been far longer than that.', source_url: SRC.okProclaim.url },
      { side: 'for', who: 'J.H. Snider', role: 'Researcher who studies state constitutional meetings, writing an opinion piece', says: 'It lets voters go around lawmakers on topics they avoid, such as how voting maps are drawn and ethics rules.', source_url: SRC.okSnider.url },
      { side: 'against', who: 'Michael Bates', role: 'Tulsa writer, in an opinion piece', says: 'Special interests with money could control who gets picked. City voters could outvote rural areas.', source_url: SRC.okBates.url },
      { side: 'against', who: 'Mark McBride', role: 'Former state lawmaker who sued to stop the vote', says: 'A meeting could be fine, but only lawmakers can start it. The governor went too far.', source_url: SRC.okSentinel.url },
    ],
    groups: [
      { name: 'Rural voters', text: 'Critics say rural areas could have less say than cities. One plan would give every county two seats.', kind: 'reported', source_url: SRC.okSentinel.url },
      { name: 'State lawmakers', text: 'The meeting could suggest changes to their powers, such as who draws voting maps.', kind: 'reported', source_url: SRC.okSnider.url },
      { name: 'Taxpayers', text: 'The vote alone is expected to cost close to $2 million. We found no cost for the meeting.', kind: 'reported', source_url: SRC.okVoice.url },
      { name: 'Everyone who lives in Oklahoma', text: 'A state constitution covers schools, taxes, courts, and rights. No one can say yet which parts would change.', kind: 'reading', source_url: SRC.okBallotpedia.url },
    ],
    who: 'It could reach everyone in Oklahoma, but no changes have been written yet. We found no study of how it would affect people by income, race, gender, or age.', who_source: SRC.okBallotpedia.url,
    sources: [SRC.okProclaim.url, SRC.okBallotpedia.url, SRC.okCourt.url, SRC.okVoice.url],
  },
  {
    id: 'measure-la-lawyers', election_id: 'la-2027', letter: 'A', title: 'Rules for lawyers from other states', level: 'state', area: 'State of Louisiana', ballot_order: 1, state: 'LA', vote_day: '2027-04-17', calculator: null, status: '',
    passes_with: 'Constitutional amendment. It passes with more than half the votes',
    official_text: 'Do you support an amendment granting the Louisiana Supreme Court the authority to discipline out-of-state attorneys in certain circumstances?',
    summary: 'Lawyers can be punished if they break the rules of their job. This asks if Louisiana’s top court should have clear power to punish lawyers from other states who do legal work in Louisiana.',
    yes_effect: 'Adds this power to the state’s main rule book, the constitution.',
    no_effect: 'Keeps the constitution the same. The court still has the rules it has now.',
    pros: ['It could close a gap and protect people who hire lawyers after a storm.', 'It could reach the owners of a law firm, not only the lawyers who show up in court.'],
    cons: ['Critics say the state already has rules and laws that cover this.', 'Louisiana still could not take away a license that another state gave.'],
    if_passes: ['The court gets clear power over certain lawyers and law firm owners from other states.', 'People with a complaint about one of those lawyers could take it to Louisiana’s system.'],
    if_fails: ['The rules stay as they are.', 'Other states would still handle most punishment for their own lawyers.'],
    voices: [
      { side: 'for', who: 'State lawmakers who back the change', role: 'No lawmaker in either chamber voted against it', says: 'It protects storm victims. After hurricanes in 2020 and 2021, a Texas law firm filed thousands of lawsuits in Louisiana and then ran into trouble.', source_url: SRC.laEthics.url },
      { side: 'against', who: 'ACLU of Louisiana', role: 'A civil rights group, speaking about a similar question in 2025', says: 'Laws that deal with this problem are already in place.', source_url: SRC.laEthics.url },
      { side: 'against', who: 'Public Affairs Research Council of Louisiana', role: 'A research group that explains ballot questions and does not take sides', says: 'Its guide lists this argument against: court rules already cover many of these lawyers.', source_url: SRC.laEthics.url },
    ],
    groups: [
      { name: 'People hurt by storms', text: 'They often hire lawyers to deal with insurance companies. The Texas firm had many of these clients.', kind: 'reported', source_url: SRC.laEthics.url },
      { name: 'Lawyers from other states', text: 'Those who work in Louisiana could face punishment there, not only at home.', kind: 'reported', source_url: SRC.laFirst.url },
      { name: 'Owners of law firms', text: 'People who own or run a firm could be covered. Critics say those words are not clearly defined.', kind: 'reported', source_url: SRC.laEthics.url },
    ],
    who: 'It matters most to people in Louisiana who hire a lawyer from another state. We found no study of how it would affect people by income, race, gender, or age.', who_source: SRC.laEthics.url,
    sources: [SRC.laFirst.url, SRC.laBallotpedia.url, SRC.laEthics.url],
  },
]
export const stateMeasures = (code: string) => STATE_MEASURES.filter((m) => m.state === code)
