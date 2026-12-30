import type { CandidatePosition, Issue } from '../types'
import { SRC } from './sources'

/**
 * Statements are word for word from Chicago Explainer's Voter Match, which sent them to the mayoral campaigns.
 * Answers run in this order: Johnson, Mendoza, Kelly, Holberg, Brewer, Cardenas, Quigley.
 */
const ANSWERED = ['johnson', 'mendoza', 'kelly', 'holberg', 'brewer', 'cardenas', 'quigley']
const list: [string, string, string, string, string][] = [
  ['employer-tax', 'Employer tax', 'The city should add a tax on large employers to help close its budget gap.', 'A budget gap is when the city plans to spend more than it takes in.', 'SA SD SD D SD SD D'],
  ['property-tax', 'Property taxes', 'To close budget gaps, the city should be willing to raise property taxes.', 'Owners pay property tax. Renters may feel it if a landlord raises the rent.', 'SD D SD SD D D D'],
  ['small-buildings', 'Small apartment buildings', 'Two-flats, accessory units and apartments near transit should be allowed without special zoning approval.', 'A two-flat has two homes. An accessory unit is a small extra home on a lot, like a coach house.', 'A A SA A SA A SA'],
  ['rent-control', 'Rent control', 'Illinois should end its ban on local rent control so Chicago can adopt it.', 'Rent control limits how much rent can go up. State law does not let cities use it now.', 'SA SD SD D N D D'],
  ['home-sale-tax', 'Tax on costly property sales', 'Chicago should raise the tax on sales of property worth more than $1 million to pay for homeless services.', 'The tax is paid when a property is sold.', 'SA D D N D D D'],
  ['crisis-calls', 'Mental health crisis calls', 'More mental health 911 calls should go to trained responders instead of police.', 'Trained responders could include counselors or medics.', 'SA A A A SA A SA'],
  ['gunshot-tech', 'Gunshot detection', 'Chicago should bring back gunshot detection technology such as ShotSpotter.', 'These systems use microphones to alert police to sounds like gunfire.', '- SA SA A SA A N'],
  ['police', 'Police hiring', 'Chicago should grow the police force by about 1,000 officers beyond what it budgets for today.', 'Officers are paid from the city budget.', 'SD SA - D D D SD'],
  ['schools', 'School closings', 'CPS should close or merge schools with very low enrollment.', 'CPS is Chicago Public Schools. Low enrollment means few students for the size of the building.', 'SD A N N N D SD'],
  ['bus-lanes', 'Bus lanes', 'The city should add bus-only lanes even where it removes car lanes or parking.', 'Only buses can use these lanes.', 'SA N D A A D A'],
  ['stadiums', 'Stadium funding', 'Public money should help build or renovate stadiums for the Bears or other teams.', 'Public money comes from taxes and fees.', '- D D D D D SD'],
  ['welcoming-city', 'Immigration enforcement', 'Chicago should keep its Welcoming City ordinance, which limits police cooperation with federal immigration enforcement.', 'An ordinance is a city law.', 'SA A D SA SA A SA'],
  ['all-electric', 'All-electric buildings', 'New buildings in Chicago should be required to be all-electric, with no gas hookups.', 'Heat and stoves would run on electricity instead of gas.', 'SA D SD N D D A'],
]
export const ISSUES: Issue[] = list.map(([id, name, statement, plain], i) => ({ id, name, statement, plain, sort_order: i + 1 }))

/** How a written answer becomes a number on the 1 to 10 scale. The results page shows this to everyone. */
const SCALE: Record<string, [number, string]> = { SD: [1, 'Strongly disagree'], D: [3, 'Disagree'], N: [5.5, 'Neutral'], A: [8, 'Agree'], SA: [10, 'Strongly agree'] }

/** Written answers left out because another news report says something different: Johnson on gunshot detection and stadiums, Kelly on police hiring. */
const BACKED: Record<string, string[]> = {
  'employer-tax': ['johnson'], 'property-tax': ['mendoza', 'kelly', 'holberg', 'cardenas', 'quigley'], 'small-buildings': ['kelly', 'holberg', 'cardenas', 'quigley'],
  'home-sale-tax': ['johnson'], schools: ['quigley'], stadiums: ['mendoza', 'kelly', 'brewer', 'cardenas', 'quigley'],
}
const REPORT: Record<string, string> = { 'employer-tax': SRC.johnson.url, 'property-tax': SRC.bisnow.url, 'small-buildings': SRC.bisnow.url, 'home-sale-tax': SRC.bisnow.url, schools: SRC.sunPitch.url, stadiums: SRC.stadium.url }
/** Reported positions need two publishers that agree. */
const reported: [string, string, 'A' | 'D', string, string, string][] = [
  ['giannoulias', 'property-tax', 'D', 'Plans to keep the city’s property tax total flat.', SRC.alexiPlan.url, SRC.wttwDebt.url],
  ['giannoulias', 'small-buildings', 'A', 'Wants to make it easier to build small apartment buildings and homes near transit.', SRC.alexiPlan.url, SRC.bisnow.url],
  ['giannoulias', 'police', 'A', 'Wants to hire 1,000 new officers.', SRC.alexiPlan.url, SRC.wttwDebt.url],
  ['carter-walters', 'welcoming-city', 'D', 'Wants to end the Welcoming City ordinance.', SRC.carter.url, SRC.sunWho.url],
  ['ma', 'property-tax', 'D', 'Wants lower property taxes.', SRC.wttwRunning.url, SRC.nbcWho.url],
]
export const POSITIONS: CandidatePosition[] = [
  ...list.flatMap(([issue_id, , , , answers]) => answers.split(' ').flatMap((a, i) => a === '-' ? [] : [{
    candidate_id: ANSWERED[i], issue_id, spectrum_value: SCALE[a][0], summary: `The campaign answered “${SCALE[a][1]}.”`, source_url: SRC.match.url, also: BACKED[issue_id]?.includes(ANSWERED[i]) ? [REPORT[issue_id]] : [],
  }])),
  ...reported.map(([candidate_id, issue_id, a, summary, source_url, second]) => ({ candidate_id, issue_id, spectrum_value: SCALE[a][0], summary, source_url, also: [second] })),
]
