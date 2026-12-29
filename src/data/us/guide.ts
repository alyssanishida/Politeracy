import type { ElectionDate, GlossaryTerm, GuideStep, VoteMethod } from '../types.ts'
import { SRC } from './sources.ts'

const steps: [string, VoteMethod[], boolean, string, string, ElectionDate | null, string][] = [
  ['check-registration', [], false, 'Check that you are registered', 'Look yourself up on the Chicago Board of Elections site. Make sure your name and address are right.', 'registration_deadline', SRC.board.url],
  ['first-register', [], true, 'Register for the first time', 'You must be a U.S. citizen, be 18 by Election Day, and have lived in your precinct for 30 days. Sign up online, by mail, or in person. If you miss this date, you can still register in person when you go to vote.', 'registration_deadline', SRC.register.url],
  ['first-id', [], true, 'Find your ID', 'To register in person, bring two kinds of ID. One must show your current address. Once you are registered at your address, you don’t usually need ID to vote.', null, SRC.id.url],
  ['read-ballot', [], false, 'Read your sample ballot', 'Go through it at home, with no rush. Mark your notes in PoLiteracy and copy them to paper.', null, SRC.list.url],
  ['mail-request', ['mail'], false, 'Ask for a mail ballot', 'Apply on the Board of Elections site or by mail by this date.', 'mail_request_deadline', SRC.calendar.url],
  ['mail-sign', ['mail'], false, 'Fill it in, then sign the envelope', 'Do not use red ink. Sign and seal the return envelope. Your signature is how the office knows the ballot is yours.', null, SRC.mail.url],
  ['mail-return', ['mail'], false, 'Return it', 'Mail it early, or put it in a drop box at an early voting site. It must be postmarked by this date and arrive by March 9.', 'mail_return_deadline', SRC.league.url],
  ['track', ['mail'], false, 'Track your ballot', 'Sign up for emails that tell you where your ballot is. If you change your mind, you can hand in your mail ballot and vote in person.', null, SRC.mail.url],
  ['early-pick', ['early'], false, 'Pick a day to go', 'Early voting starts downtown on January 21. Sites in all 50 wards open later. You can go any day through this date.', 'early_voting_end', SRC.early.url],
  ['day-plan', ['election-day'], false, 'Pick a time and a ride', 'Polls are open from 6 a.m. to 7 p.m. Look up your polling place just before you go.', 'election_day', SRC.board.url],
  ['check-in', ['early', 'election-day'], false, 'Check in', 'Give your name and address. Your signature is checked against the one on file. Bring ID in case there is a question.', null, SRC.id.url],
  ['first-mistake', ['early', 'election-day'], true, 'Ask if you get stuck', 'Election judges are there to help. If there is a problem with your registration, ask about a provisional ballot.', null, SRC.id.url],
  ['runoff', [], false, 'Watch for a runoff', 'If no one gets more than half the votes in a race, the top two meet again on April 6.', null, SRC.calendar.url],
]
export const GUIDE: GuideStep[] = steps.map(([id, methods, first_time_only, title, text, due, source_url], i) => ({ id, methods, first_time_only, title, text, due, sort_order: i + 1, source_url }))

const words: [string, string[], string, string?][] = [
  ['Absentee ballot', ['mail ballot', 'mail ballots'], 'A ballot you fill in at home. You mail it back, put it in a drop box, or hand it in.'],
  ['Advisory', ['advisory referendum', 'advisory question'], 'Not binding. The vote shows leaders what people think, but it does not make or change a law.', SRC.councilVotes.url],
  ['Alderperson', ['alderpersons', 'alderman'], 'A member of the Chicago City Council. Each one speaks for one ward.', SRC.council.url],
  ['Ballot measure', ['ballot measures', 'referendum', 'referenda'], 'A question on the ballot that people vote on directly, with YES or NO.'],
  ['Certified', ['certifies', 'certify', 'certification'], 'Made official. After an election, it means the count is complete and correct.'],
  ['Drop box', ['drop boxes'], 'A locked box where you can leave your mail ballot. Election officials control it.'],
  ['Early voting', [], 'Voting in person before Election Day at a site the election office picks.'],
  ['Ordinance', ['ordinances'], 'A law passed by a city.'],
  ['Precinct', ['precincts'], 'A small voting area. Your precinct sets which contests are on your ballot.'],
  ['Property tax', ['property taxes', 'real estate taxes'], 'A yearly tax on land and buildings, based on what they are worth.', SRC.housing.url],
  ['Provisional ballot', ['provisional ballots'], 'A backup ballot you can use if there is a question about your registration. It counts once officials confirm you can vote.'],
  ['Runoff', [], 'A second election between the top two people, held when no one gets more than half the votes.', SRC.calendar.url],
  ['Sister agencies', ['sister agency'], 'Public bodies that work with the city but run on their own, such as the CTA and the public schools.', SRC.debt.url],
  ['Veto', ['vetoes'], 'When a mayor or governor blocks a law that was just passed.', SRC.mayor.url],
  ['Ward', ['wards'], 'One of the 50 parts of Chicago. Each one elects its own member of the City Council.', SRC.council.url],
  ['Zoning', [], 'City rules about what can be built in each place.', SRC.council.url],
]
export const GLOSSARY: GlossaryTerm[] = words.map(([term, aliases, meaning, source_url = SRC.glossary.url]) => ({ term, aliases, meaning, source_url }))
