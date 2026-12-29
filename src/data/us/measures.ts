import type { BallotMeasure } from '../types'
import { ELECTION } from './elections'
import { SRC } from './sources'

const common = { election_id: ELECTION.id, level: 'local' as const, area: 'City of Chicago', passes_with: 'Advisory only. The result does not change any law', calculator: null }
export const MEASURES: BallotMeasure[] = [
  {
    ...common, id: 'measure-1', letter: '1', title: 'A monument to music and the arts', ballot_order: 5,
    official_text: 'Should the City create a permanent monument celebrating Chicago’s global contributions to music and the arts?',
    summary: 'This asks if the city should build a lasting monument to Chicago’s music and art. It does not say what it would look like, where it would go, or what it would cost.',
    yes_effect: 'Tells city leaders you want the monument. It does not start the project.',
    no_effect: 'Tells city leaders you do not want the monument. Nothing changes.',
    pros: [], cons: [],
    who: 'The question gives no cost and no place. We found no data on who it would affect.', who_source: null,
    sources: [SRC.list.url, SRC.councilVotes.url],
  },
  {
    ...common, id: 'measure-2', letter: '2', title: 'A separate lawyer for the City Council', ballot_order: 6,
    official_text: 'Should the Chicago City Council establish and fully fund its own independent legal counsel separate from the City’s Law Department?',
    summary: 'The city’s Law Department now gives legal advice to the City Council. This asks if the Council should hire and pay for its own lawyers. The question does not give a cost.',
    yes_effect: 'Tells city leaders you want the Council to have its own lawyers. It does not hire them.',
    no_effect: 'Tells city leaders you want to keep things as they are. Nothing changes.',
    pros: ['Supporters say it would help the Council work on its own, apart from the mayor.', 'Supporters say voters should get to weigh in.'],
    cons: ['The mayor and the Law Department say the Council can’t do this unless the state allows it.', 'One alderperson warned that a similar plan in 2024 would create more gridlock.'],
    who: 'It would most directly affect the 50 Council members and the mayor’s Law Department. We found no data on how it would affect groups of residents.', who_source: SRC.counselHistory.url,
    sources: [SRC.list.url, SRC.counselRecord.url, SRC.sunReferenda.url, SRC.counselHistory.url],
  },
  {
    ...common, id: 'measure-3', letter: '3', title: 'Money workers owe the city', ballot_order: 7,
    official_text: 'Should the City of Chicago withhold funding from its sister agencies, namely, the Chicago Public Schools, Chicago Housing Authority, Chicago Park District, City Colleges, and the Chicago Transit Authority, that do not enforce employee debt repayment plans for outstanding debt owed to the City?',
    summary: 'Some people who work for the public schools, the CTA, and other agencies owe the city money. This asks if the city should hold back funds from an agency that does not make its workers pay what they owe.',
    yes_effect: 'Tells city leaders you want them to hold back funds from those agencies. It does not cut any funds.',
    no_effect: 'Tells city leaders you do not want them to hold back funds for this reason. Nothing changes.',
    pros: ['City and agency workers owed at least $23.5 million in early 2026. More payment plans could bring more of it in.'],
    cons: ['These agencies run schools, trains, buses, parks, and housing. Holding back funds could affect those services.'],
    who: 'At least 13,000 city and agency workers owed money in early 2026. Public school workers owed nearly $10 million, and CTA workers owed nearly $9 million. About $7 million was being paid back through plans.', who_source: SRC.debt.url,
    sources: [SRC.list.url, SRC.councilVotes.url, SRC.debt.url],
  },
]
