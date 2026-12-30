import type { Race, Runner, Source } from '../types.ts'

const src = (url: string, title: string, publisher: string, kind: Source['kind'] = 'News report'): Source => ({ url: `https://${url}`, title, publisher, kind, checked_on: '2026-12-29' })
const wiki = (page: string, title: string) => src(`en.wikipedia.org/wiki/${page}`, title, 'Wikipedia', 'Voter guide')
const R = {
  calendar: src('ivn.us/2027-elections-calendar/', '2027 elections calendar', 'Independent Voter News'),
  mayors: src('ballotpedia.org/United_States_mayoral_elections,_2027', '2027 mayoral elections', 'Ballotpedia', 'Voter guide'),
  year: wiki('2027_United_States_elections', '2027 United States elections'),
  kyWiki: wiki('2027_Kentucky_gubernatorial_election', '2027 Kentucky governor election'),
  kyComer: src('rollcall.com/2026/11/17/rep-james-comer-launches-2027-bid-for-kentucky-governor/', 'Rep. James Comer launches 2027 bid for Kentucky governor', 'Roll Call'),
  kyAdkins: src('www.wkyufm.org/2026-07-21/former-beshear-advisor-rocky-adkins-joins-2027-kentucky-governors-race', 'Rocky Adkins joins 2027 Kentucky governor’s race', 'WKYU Public Radio'),
  kyColeman: src('www.wvxu.org/2026-04-20/kentucky-lt-gov-jacqueline-coleman-announces-run-for-governor', 'Lt. Gov. Jacqueline Coleman announces run for governor', 'WVXU Public Radio'),
  msWiki: wiki('2027_Mississippi_gubernatorial_election', '2027 Mississippi governor election'),
  msRace: src('msgovrace.com', 'Mississippi governor’s race tracker', 'MS Gov Race', 'Voter guide'),
  msToday: src('mississippitoday.org/2026/08/11/mississippi-today-analyzes-the-growing-list-of-2027-candidates-for-governor/', 'The growing list of 2027 candidates for governor', 'Mississippi Today'),
  laWiki: wiki('2027_Louisiana_gubernatorial_election', '2027 Louisiana governor election'),
  laGranger: src('lailluminator.com/2026/12/01/dustin-granger-becomes-first-democrat-to-enter-2027-governors-race/', 'Dustin Granger enters 2027 governor’s race', 'Louisiana Illuminator'),
  laCrockett: src('www.wafb.com/2026/11/06/tallulah-native-gary-crockett-announces-run-louisiana-governor/', 'Gary Crockett announces run for Louisiana governor', 'WAFB'),
  wiPoll: src('www.pollcheck.co.uk/us/wisconsin-supreme-court-2027/', 'Wisconsin Supreme Court 2027 election', 'PollCheck', 'Research'),
  wiTmj: src('www.tmj4.com/news/local-news/two-candidates-have-entered-the-2027-wisconsin-supreme-court-race', 'Two candidates have entered the 2027 Supreme Court race', 'TMJ4 News'),
  mnNews: src('www.news5cleveland.com/politics/congress/minnesota-gov-elect-klobuchar-appoints-democratic-us-rep-kelly-morrison-to-replace-her-in-senate', 'Klobuchar appoints Rep. Kelly Morrison to replace her in the Senate', 'Scripps News'),
  mnWiki: wiki('2027_United_States_Senate_special_election_in_Minnesota', '2027 U.S. Senate special election in Minnesota'),
  ilLeague: src('www.lwvil.org/election-calendar', 'Illinois election calendar', 'League of Women Voters of Illinois', 'Voter guide'),
  ilLake: src('www.lakecountyil.gov/4528', 'February 23, 2027, consolidated primary', 'Lake County Clerk', 'Election office'),
  tampaWiki: wiki('2027_Tampa_mayoral_election', '2027 Tampa mayor election'),
  tampaWusf: src('www.wusf.org/politics-issues/2026-04-15/tampa-city-councilman-bill-carlson-running-for-mayor', 'Tampa council member Bill Carlson joins crowded mayor’s race', 'WUSF Public Media'),
  jaxWiki: wiki('2027_Jacksonville_mayoral_election', '2027 Jacksonville mayor election'),
  jaxNews: src('www.actionnewsjax.com/news/local/here-are-other-jacksonville-mayoral-candidates-after-deegan-announces-reelection-bid/PWZXSYHU2ZEYFKZCO2I6G6KNRE/', 'Jacksonville mayoral candidates', 'Action News Jax'),
  jaxDuggan: src('jaxtoday.org/2026/10/02/duggan-announces-run-for-mayor/', 'Duggan announces run for mayor', 'Jacksonville Today'),
  denWiki: wiki('2027_Denver_mayoral_election', '2027 Denver mayor election'),
  denNews: src('denverite.com/2026/12/07/denver-mayoral-city-council-election-campaign-finance/', 'Money in Denver’s mayor and council races', 'Denverite'),
  denLewis: src('denverite.com/2026/07/17/councilmember-shontel-lewis-will-run-for-denver-mayor/', 'Council member Shontel Lewis will run for Denver mayor', 'Denverite'),
  denCalderon: src('www.cbsnews.com/colorado/news/lisa-calderon-announces-bid-denver-mayor-2027-election', 'Lisa Calderón announces bid for Denver mayor', 'CBS News Colorado'),
  kcWiki: wiki('2027_Kansas_City_mayoral_election', '2027 Kansas City mayor election'),
  kcList: src('www.kctv5.com/2026/05/15/list-mayoral-candidates-running-mayor-kansas-city-2027/', 'Candidates running for mayor of Kansas City in 2027', 'KCTV5'),
  kcParks: src('www.kctv5.com/2026/12/08/kansas-city-mayor-pro-tem-ryana-parks-shaw-enters-mayoral-race/', 'Ryana Parks-Shaw enters mayoral race', 'KCTV5'),
  csWiki: wiki('2027_Colorado_Springs_mayoral_election', '2027 Colorado Springs mayor election'),
  csPolitics: src('www.coloradopolitics.com/2026/10/15/donelson-candidates-file-for-colorado-springs-mayor-race/', 'Candidates file for Colorado Springs mayor race', 'Colorado Politics'),
  csCity: src('coloradosprings.gov/CandidateInformation', 'April 6, 2027, general municipal election', 'City of Colorado Springs', 'Election office'),
  madTracker: src('isthmus.com/news/news/2027-madison-mayor-candidate-tracker/', '2027 Madison mayor candidate tracker', 'Isthmus'),
  madAbbas: src('madison365.com/syed-abbas-former-madison-common-council-president-announces-bid-for-mayor/', 'Syed Abbas announces bid for mayor', 'Madison365'),
  madDrop: src('wisconsinexaminer.com/2026/10/23/madison-mayor-satya-rhodes-conway-announced-she-is-dropping-reelection-bid/', 'Mayor Satya Rhodes-Conway drops reelection bid', 'Wisconsin Examiner'),
  colAxios: src('axios.com/local/columbus/2026/11/30/2027-mayor-election-ginther-hardin-abdullahi-campaign', 'Columbus’ 2027 mayoral race is heating up', 'Axios Columbus'),
  colWosu: src('www.wosu.org/politics-government/2025-05-28/columbus-mayor-andrew-ginther-will-run-for-re-election-in-2027-seeking-fourth-consecutive-term', 'Mayor Andrew Ginther will run for reelection in 2027', 'WOSU Public Media'),
  indyWfyi: src('www.wfyi.org/wfyi-news/2026-04-27/indianapolis-mayor-race-2027-democrats-hunley-osili-bride', 'Indianapolis mayor race 2027', 'WFYI Public Media'),
  indyAxios: src('axios.com/local/indianapolis/2026/12/15/four-democrats-competing-visions-mayor-mears-hunley-osili-mcbride', '4 Democrats offer competing visions for Indy mayor', 'Axios Indianapolis'),
  indyFox: src('fox59.com/news/marion-county-prosecutor-ryan-mears-enters-indianapolis-mayoral-race/amp/', 'Ryan Mears enters Indianapolis mayoral race', 'FOX59'),
  phlWiki: wiki('2027_Philadelphia_mayoral_election', '2027 Philadelphia mayor election'),
  phlInq: src('www.inquirer.com/politics/philadelphia/parker-reelection-progressive-challenger-krasner-20260615.html', 'Mayor Parker’s reelection campaign', 'The Philadelphia Inquirer'),
  nashWiki: wiki('2027_Nashville_mayoral_election', '2027 Nashville mayor election'),
  nashFox: src('fox17.com/news/local/nashville-mayoral-candidates-weigh-in-on-property-taxes', 'Nashville mayoral candidates weigh in on property taxes', 'FOX 17 Nashville'),
  nashScene: src('www.nashvillescene.com/news/pithinthewind/joy-styles-mayoral-run/article_ed1c6c35-d59f-4061-8d79-c7f9b1a8a4dd.html', 'Joy Styles’ run for mayor', 'Nashville Scene'),
  ftwNbc: src('www.nbcdfw.com/news/local/fort-worth-mayor-mattie-parker-wont-run-for-reelection/4113662/', 'Mayor Mattie Parker won’t run for reelection', 'NBC 5 Dallas-Fort Worth'),
  ftwMap: src('fortworth.culturemap.com/news/city-life/mayor-mattie-parker-no-reelection/', 'Mayor Mattie Parker will not seek reelection', 'CultureMap Fort Worth'),
}
export const RACE_SOURCES: Source[] = Object.values(R)

/** "Name | party letter or nothing | job", one person per line. */
const people = (list: string): Runner[] => list.trim().split('\n').map((l) => { const [name, party, job] = l.split('|').map((x) => x.trim()); return { name, party: party || null, job: job ?? '' } })
const urls = (...s: Source[]) => s.map((x) => x.url)
const stage = (list: string) => list.split(', ').map((x) => { const [day, ...name] = x.split(' '); return { day, name: name.join(' ') } })
const UNSET = 'More people can still join. Names are in alphabetical order, because the ballot order is not set.'

type Row = Race & { state: string; city?: string }
const governor = (state: string, area: string, stages: string, list: string, sources: string[], note = UNSET): Row =>
  ({ id: `${state.toLowerCase()}-governor-2027`, state, name: 'Governor', area, level: 'state', stages: stage(stages), people: people(list), note, source_urls: sources })
const mayor = (state: string, city: string, stages: string, list: string, sources: string[], note = UNSET): Row =>
  ({ id: `${city.toLowerCase().replaceAll(' ', '-')}-mayor-2027`, state, city, name: 'Mayor', area: `City of ${city}`, level: 'local', stages: stage(stages), people: list ? people(list) : [], note, source_urls: sources })
const legislature = (state: string, area: string, stages: string): Row =>
  ({ id: `${state.toLowerCase()}-legislature-2027`, state, name: 'State lawmakers', area, level: 'state', stages: stage(stages), people: [], note: 'We have not found a full candidate list that two sources agree on yet.', source_urls: urls(R.calendar, R.year) })

/** Only people and dates that at least two publishers report. A name found in one place is left out. */
export const RACES: Row[] = [
  governor('KY', 'Kentucky', '2027-05-18 Primary, 2027-11-02 General election', `
Rocky Adkins | D | Former adviser to the governor and former state lawmaker
Jacqueline Coleman | D | Lieutenant governor
James Comer | R | U.S. Representative, Kentucky 1st District`, urls(R.kyWiki, R.kyComer, R.kyAdkins, R.kyColeman)),
  governor('MS', 'Mississippi', '2027-08-03 Primary, 2027-08-31 Primary runoff, 2027-11-02 General election', `
Lynn Fitch | R | Attorney general
Andy Gipson | R | Agriculture commissioner
Philip Gunn | R | Former speaker of the state House
Larry McNair | R | Pastor and business owner
Shad White | R | State auditor
Ivana Williams | D | Former state trooper
Priscilla Williams-Till | D | Teacher and advocate`, urls(R.msWiki, R.msRace, R.msToday), 'People can sign up from January 4 to February 1, 2027. Names are in alphabetical order.'),
  governor('LA', 'Louisiana', '2027-10-09 First round, 2027-11-20 Runoff if needed', `
Gary Crockett | | Announced a run in November 2026
Dustin Granger | D | Financial adviser`, urls(R.laWiki, R.laGranger, R.laCrockett), 'Governor Jeff Landry holds this office now. Our sources differ on whether Landry has said yes to running again, so we don’t list a run. More people can still join. Names are in alphabetical order.'),
  legislature('LA', 'Louisiana Legislature', '2027-10-09 First round, 2027-11-20 Runoff if needed'),
  legislature('MS', 'Mississippi Legislature', '2027-08-03 Primary, 2027-08-31 Primary runoff, 2027-11-02 General election'),
  legislature('NJ', 'New Jersey Legislature', '2027-06-08 Primary, 2027-11-02 General election'),
  legislature('VA', 'Virginia General Assembly', '2027-06-15 Primary, 2027-11-02 General election'),
  { id: 'wi-supreme-court-2027', state: 'WI', name: 'State Supreme Court', area: 'Wisconsin', level: 'state', stages: stage('2027-02-16 Primary if 3 or more run, 2027-04-06 General election'), people: people(`
Pedro Colón | | State appeals court judge
Megan Thomas | | Assistant U.S. attorney`), note: 'This race has no party on the ballot. The seat is open. ' + UNSET, source_urls: urls(R.wiPoll, R.wiTmj) },
  { id: 'mn-senate-2027', state: 'MN', name: 'U.S. Senate, special election', area: 'Minnesota', level: 'national', stages: stage('2027-08-10 Primary, 2027-11-02 Special election'), people: [], note: 'Amy Klobuchar was elected governor and picked U.S. Rep. Kelly Morrison to fill this seat until voters choose. We have not found a candidate list that two sources agree on yet.', source_urls: urls(R.mnNews, R.mnWiki) },
  { id: 'il-local-2027', state: 'IL', name: 'Mayors, village boards, school boards, parks, and libraries', area: 'Your town and districts', level: 'local', stages: stage('2027-02-23 Primary where needed, 2027-04-06 Local election'), people: [], note: 'Each county clerk posts the candidate list for its towns. We do not have those lists yet. Your county clerk does.', source_urls: urls(R.ilLeague, R.ilLake) },
  mayor('FL', 'Tampa', '2027-03-02 Election, 2027-04-27 Runoff if needed', `
Bob Buckhorn | | Former mayor
Bill Carlson | | City Council member
Ryan Edwards | |
Anthony Gilbert | |
Gary Hartfield | |
Alan Henderson | |
Lynn Hurtak | | City Council member
Julie Magill | |
Tres Rodmon | |
Taryn Sabia | |
Reginald Strachan | |`, urls(R.tampaWiki, R.tampaWusf), 'We show a job only where two sources agree on it. ' + UNSET),
  mayor('FL', 'Jacksonville', '2027-03-09 First round, 2027-05-18 Runoff if needed', `
Donna Deegan | D | Mayor
Wyman Duggan | R | State representative`, urls(R.jaxWiki, R.jaxNews, R.jaxDuggan), 'Others have filed too, including Armstrong, Brown, Desprez, and Long. ' + UNSET),
  mayor('CO', 'Denver', '2027-04-06 Election, 2027-06-01 Runoff if needed', `
Lisa Calderón | | Ran for mayor in 2019 and 2023
Mike Johnston | | Mayor
Shontel Lewis | | City Council member`, urls(R.denWiki, R.denNews, R.denLewis, R.denCalderon)),
  mayor('MO', 'Kansas City', '2027-04-06 Primary, 2027-06-22 General election', `
Ryana Parks-Shaw | | Mayor pro tem and City Council member
Crispin Rea | | City Council member
Wes Rogers | | City Council member
Kenda Tomes McClain | |`, urls(R.kcWiki, R.kcList, R.kcParks)),
  mayor('CO', 'Colorado Springs', '2027-04-06 Election', `
Yemi Mobolade | | Mayor
Joshua Tiegen | |
Mark VanderWerf | | Former county commissioner`, urls(R.csWiki, R.csPolitics, R.csCity)),
  mayor('WI', 'Madison', '2027-02-16 Primary, 2027-04-06 General election', `
Syed Abbas | | Former Common Council president
Brian Benford | |
April Kigeya | |
Larry “Ace” Williams | |`, urls(R.madTracker, R.madAbbas, R.madDrop), 'Mayor Satya Rhodes-Conway is not running again. One local tracker lists at least nine more people. We name those that two sources agree on. ' + UNSET),
  mayor('OH', 'Columbus', '2027-05-04 Primary, 2027-11-02 General election', `
Munira Abdullahi | | State representative
Andrew Ginther | | Mayor
Shannon Hardin | | City Council president`, urls(R.colAxios, R.colWosu)),
  mayor('IN', 'Indianapolis', '2027-05-04 Primary, 2027-11-02 General election', `
David Bride | D | Works for the city’s public works department
Andrea Hunley | D | Former state senator and school principal
Ryan Mears | D | Marion County prosecutor
Vop Osili | D | City-County Council member`, urls(R.indyWfyi, R.indyAxios, R.indyFox), 'People can sign up from January 6 to February 5, 2027. Names are in alphabetical order.'),
  mayor('PA', 'Philadelphia', '2027-05-18 Primary, 2027-11-02 General election', `
Cherelle Parker | D | Mayor`, urls(R.phlWiki, R.phlInq)),
  mayor('TN', 'Nashville', '2027-08-05 Election', `
Freddie O’Connell | | Mayor
Joy Styles | | Metro Council member
Lou Wilbanks | |`, urls(R.nashWiki, R.nashFox, R.nashScene)),
  mayor('TX', 'Fort Worth', '2027-05-01 Election', '', urls(R.ftwNbc, R.ftwMap), 'Mayor Mattie Parker is not running again, so the seat is open. We have not found a candidate list that two sources agree on yet.'),
  mayor('TX', 'Houston', '2027-11-02 Election', '', urls(R.calendar, R.mayors), 'John Whitmire is mayor now. We have not found a candidate list that two sources agree on yet.'),
  mayor('TX', 'Dallas', '2027-11-02 Election', '', urls(R.calendar, R.mayors), 'We have not found a candidate list that two sources agree on yet.'),
  mayor('TN', 'Memphis', '2027-10-07 Election', '', urls(R.calendar, R.mayors), 'Paul Young is mayor now. We have not found a candidate list that two sources agree on yet.'),
]
export function racesFor(state: string, city: string, today: string): Race[] {
  return RACES.filter((r) => r.state === state && (!r.city || r.city === city) && r.stages.at(-1)!.day >= today && !(r.id === 'il-local-2027' && city === 'Chicago'))
    .map(({ state: _s, city: _c, ...r }) => (_c ? { ...r, note: `This race is for people who live inside the city limits. ${r.note}` } : r))
}
