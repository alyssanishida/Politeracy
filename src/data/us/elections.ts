import type { Election, Office } from '../types.ts'
import { SRC } from './sources.ts'

export const CHICAGO = { city: 'Chicago', county: 'Cook County', state: 'Illinois', wards: 50 }
/** Every ZIP code that starts with 606 is a Chicago ZIP code. */
export const isChicagoZip = (zip: string) => zip.startsWith('606')

export const ELECTION: Election = {
  id: 'chicago-2027', name: 'Chicago city election', level: 'local',
  election_day: '2027-02-23', registration_deadline: '2027-01-26',
  early_voting_start: '2027-01-21', early_voting_end: '2027-02-22',
  mail_request_deadline: '2027-02-18', mail_return_deadline: '2027-02-23',
  runoff_day: '2027-04-06',
  note: 'Mayor, city clerk, city treasurer, City Council, police district councils, and three citywide questions.',
  date_notes: {
    registration_deadline: 'Last day for paper forms. Online sign-up closes February 7. After that, register in person through Election Day.',
    early_voting_start: 'Starts downtown. Sites in all 50 wards open later.',
    mail_request_deadline: 'Last day to ask online or by mail. In person, you have until February 22.',
    mail_return_deadline: 'It must be postmarked by this day and arrive by March 9. A drop box counts.',
    election_day: 'Polls are open 6 a.m. to 7 p.m.',
  },
  ballot_note: 'Your ballot also has Police District Council seats, and some wards and precincts have extra local questions. We do not have those yet. The official list does.',
  polling_places: [
    { kind: 'Early voting', name: 'Downtown Voting Supersite', address: '137 S. State St.', hours: 'Opens January 21', note: 'Any Chicago voter can go. Check the Board’s site for hours.' },
    { kind: 'Early voting', name: 'Board of Elections office', address: '69 W. Washington St., 6th Floor', hours: 'Opens January 21', note: 'Call 312-269-7900 with questions.' },
    { kind: 'Election Day', name: 'Your polling place', address: 'It depends on your home address. Look it up on the Board’s site.', hours: 'February 23, 6 a.m. to 7 p.m.', note: 'Check it again just before you go. Places can change.' },
    { kind: 'Ballot drop boxes', name: 'Early voting sites', address: 'Every early voting site has a drop box for mail ballots.', hours: 'Same hours as early voting', note: 'Regular polling places do not have drop boxes on Election Day. Vote centers do.' },
  ],
  lookup_url: SRC.board.url, ballot_source_url: SRC.list.url, source_urls: [SRC.calendar.url, SRC.league.url, SRC.early.url],
}

export const OFFICES: Office[] = [
  {
    id: 'mayor', election_id: ELECTION.id, level: 'local', name: 'Mayor', area: 'City of Chicago', term: '4 years', ballot_order: 1, next_vote: null, by_ward: false, source_url: SRC.mayor.url,
    what_it_does: 'The mayor runs city departments, proposes the city budget, and picks people for top jobs and more than 100 boards. The mayor can veto laws. The City Council needs 34 of 50 votes to pass a law over a veto.',
    daily_life: [
      { topic: 'Schools', text: 'Does not run the schools. An elected board does. The mayor’s budget plan can still affect money the city shares.' },
      { topic: 'Housing', text: 'Runs the departments that handle permits and housing programs.' },
      { topic: 'Transportation', text: 'Runs city departments, such as the one that fixes streets.' },
      { topic: 'Public safety', text: 'Picks the heads of city departments, such as police and fire, and proposes their budgets.' },
    ],
  },
  {
    id: 'clerk', election_id: ELECTION.id, level: 'local', name: 'City Clerk', area: 'City of Chicago', term: '4 years', ballot_order: 2, next_vote: null, by_ward: false, source_url: SRC.clerk.url,
    what_it_does: 'The city clerk keeps the records of the City Council. The office also sells city vehicle stickers, residential parking permits, and some licenses.',
    daily_life: [
      { topic: 'Schools', text: 'No direct role.' },
      { topic: 'Housing', text: 'No direct role. The office keeps the public record of housing laws.' },
      { topic: 'Transportation', text: 'Sells the city sticker for your car and permits to park on some blocks.' },
      { topic: 'Public safety', text: 'No direct role.' },
    ],
  },
  {
    id: 'treasurer', election_id: ELECTION.id, level: 'local', name: 'City Treasurer', area: 'City of Chicago', term: '4 years', ballot_order: 3, next_vote: null, by_ward: false, source_url: SRC.treasurer.url,
    what_it_does: 'The city treasurer looks after the city’s cash and investments. The treasurer also sits on pension boards and runs programs that teach people about money.',
    daily_life: [
      { topic: 'Schools', text: 'No direct role.' },
      { topic: 'Housing', text: 'No direct role.' },
      { topic: 'Transportation', text: 'No direct role.' },
      { topic: 'Public safety', text: 'No direct role. Sits on pension boards for city workers.' },
    ],
  },
  {
    id: 'alderperson', election_id: ELECTION.id, level: 'local', name: 'Alderperson', area: 'Your ward', term: '4 years', ballot_order: 4, next_vote: null, by_ward: true, source_url: SRC.council.url,
    what_it_does: 'An alderperson speaks for one of the city’s 50 wards on the City Council. The Council passes city laws and the budget, and votes on zoning.',
    daily_life: [
      { topic: 'Schools', text: 'Does not run the schools. Votes on the city budget.' },
      { topic: 'Housing', text: 'Votes on zoning, which decides what can be built on your block.' },
      { topic: 'Transportation', text: 'Votes on stop signs, and picks alley and sidewalk repairs with about $1.5 million a year for each ward.' },
      { topic: 'Public safety', text: 'Votes on the budget for police and fire.' },
    ],
  },
  {
    id: 'school-board', election_id: null, level: 'local', name: 'Board of Education', area: 'Chicago Public Schools', term: '4 years', ballot_order: 10, next_vote: 'Next vote: 2028', by_ward: false, source_url: SRC.schools.url,
    what_it_does: 'This 21-member board runs Chicago Public Schools. It hires the head of the schools, passes the budget, and approves contracts.',
    daily_life: [
      { topic: 'Schools', text: 'Decides on school closings, spending, and contracts.' },
      { topic: 'Housing', text: 'No direct role. It can raise the school part of property taxes.' },
      { topic: 'Transportation', text: 'Its budget pays for school buses.' },
      { topic: 'Public safety', text: 'Sets policy inside schools.' },
    ],
  },
  {
    id: 'county-board', election_id: null, level: 'local', name: 'County Commissioner', area: 'Cook County Board', term: '4 years', ballot_order: 11, next_vote: 'Next vote: 2030', by_ward: false, source_url: SRC.county.url,
    what_it_does: 'The 17 commissioners pass Cook County’s laws and budget. The county handles public health, highways, and protecting people and property.',
    daily_life: [
      { topic: 'Schools', text: 'No direct role.' },
      { topic: 'Housing', text: 'Votes on the county budget and county laws.' },
      { topic: 'Transportation', text: 'Votes on money for county highways.' },
      { topic: 'Public safety', text: 'Votes on money to protect people and property.' },
    ],
  },
  {
    id: 'state-house', election_id: null, level: 'state', name: 'State Representative', area: 'Illinois House', term: '2 years', ballot_order: 12, next_vote: 'Next vote: 2028', by_ward: false, source_url: SRC.house.url,
    what_it_does: 'The 118 members of the Illinois House write and vote on state laws, taxes, and spending.',
    daily_life: [
      { topic: 'Schools', text: 'Votes on state spending, which includes schools.' },
      { topic: 'Housing', text: 'Votes on state housing laws, such as the ban on local rent control.' },
      { topic: 'Transportation', text: 'Votes on state spending, which includes roads and transit.' },
      { topic: 'Public safety', text: 'Votes on state crime laws.' },
    ],
  },
]
