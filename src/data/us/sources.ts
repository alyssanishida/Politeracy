import type { Source } from '../types.ts'

const S = (url: string, title: string, publisher: string, kind: Source['kind']): Source => ({ url: `https://${url}`, title, publisher, kind, checked_on: '2026-12-29' })
const board = 'Chicago Board of Election Commissioners'
const files = 'cboeprod.blob.core.usgovcloudapi.net/prod'
const explainer = 'Chicago Explainer'
const profile = (slug: string, name: string) => S(`chicagoexplainer.com/mayors/2027-election/${slug}`, `${name}: candidate profile`, explainer, 'Voter guide')

export const SRC = {
  // Chicago election
  list: S(`${files}/2026-12/Candidate%20List_20261222-1.pdf`, 'Candidates and referenda for February 23, 2027 (as of December 22, 2026)', board, 'Election office'),
  calendar: S(`${files}/2026-06/2027%20Election%20Calendar-ADOPTED.pdf`, '2027 election calendar', board, 'Election office'),
  board: S('chicagoelections.gov/', 'Your Voter Information lookup', board, 'Election office'),
  early: S('www.yahoo.com/news/politics/articles/challenges-could-delay-finalizing-chicago-141827467.html', 'Chicago mayoral ballot certified despite ongoing challenges', 'Yahoo News', 'News report'),
  mail: S('chicagoelections.gov/voting/vote-mail', 'Vote by mail', board, 'Election office'),
  id: S('chicagoelections.gov/voting/when-you-need-id-vote', 'When you need ID to vote', board, 'Election office'),
  register: S('chicagoelections.gov/en/register-to-vote-change-of-address.html', 'Register to vote or change your address', board, 'Election office'),
  league: S('www.lwvchicago.org/voter-information', 'Voter information', 'League of Women Voters of Chicago', 'Voter guide'),
  challenges: S('www.nbcchicago.com/news/local/whos-in-and-whos-out-in-chicagos-mayoral-race-here-are-the-latest-rulings/4032551/', 'Who’s in and who’s out in Chicago’s mayoral race', 'NBC Chicago', 'News report'),
  // Offices
  mayor: S('www.lwvchicago.org/city-gov/mayor', 'What the mayor does', 'League of Women Voters of Chicago', 'Voter guide'),
  council: S('www.lwvchicago.org/city-gov/city-council', 'What the City Council does', 'League of Women Voters of Chicago', 'Voter guide'),
  clerk: S('www.lwvchicago.org/city-gov/clerk', 'What the city clerk does', 'League of Women Voters of Chicago', 'Voter guide'),
  treasurer: S('www.lwvchicago.org/city-gov/treasurer', 'What the city treasurer does', 'League of Women Voters of Chicago', 'Voter guide'),
  schools: S('www.chalkbeat.org/chicago/2026/08/20/chicago-board-of-education-guide-for-historic-2026-election/', 'Guide to the Chicago Board of Education', 'Chalkbeat Chicago', 'News report'),
  county: S('www.cookcountyil.gov/board-of-commissioners/', 'Board of Commissioners', 'Cook County', 'Government record'),
  house: S('ballotpedia.org/Illinois_House_of_Representatives', 'Illinois House of Representatives', 'Ballotpedia', 'Voter guide'),
  // Candidates
  match: S('chicagoexplainer.com/voter-match/mayor-results', 'Voter Match: every campaign’s answers', explainer, 'Voter guide'),
  valencia: S('ballotpedia.org/Anna_Valencia', 'Anna Valencia', 'Ballotpedia', 'Voter guide'),
  clerkBio: S('www.chicityclerk.com/about-office-city-clerk/about-clerk-valencia', 'About Clerk Valencia', 'Office of the Chicago City Clerk', 'Government record'),
  conyears: S('ballotpedia.org/Melissa_Conyears-Ervin', 'Melissa Conyears-Ervin', 'Ballotpedia', 'Voter guide'),
  wttwEthics: S('news.wttw.com/2025/10/02/chicago-city-treasurer-melissa-conyears-ervin-agrees-pay-30k-firing-whistleblowers', 'City treasurer agrees to pay $30,000 ethics fine', 'WTTW News', 'News report'),
  leon: S('loyolaphoenix.com/2025/10/congressional-catch-up-bruce-leon/', 'Congressional Catch-up: Bruce Leon', 'The Loyola Phoenix', 'News report'),
  cash: S('www.nbcchicago.com/news/local/how-much-campaign-cash-do-chicago-mayoral-candidates-have-one-has-a-big-lead/4003584/', 'Campaign cash as of September 30, 2026, from state filings', 'NBC Chicago', 'News report'),
  brewer: profile('brewer', 'Matt Brewer'), cardenas: profile('cardenas', 'George Cardenas'), carter: profile('carter-walters', 'Danielle Carter-Walters'),
  giannoulias: profile('giannoulias', 'Alexi Giannoulias'), holberg: profile('holberg', 'Joe Holberg'), johnson: profile('johnson', 'Brandon Johnson'),
  kelly: profile('kelly', 'John Kelly'), ma: profile('ma', 'Zoe Ma'), mendoza: profile('mendoza', 'Susana Mendoza'), nee: profile('nee', 'Lisa Nee'),
  pappas: profile('pappas', 'Maria Pappas'), quigley: profile('quigley', 'Mike Quigley'), quinlan: profile('quinlan', 'Bill Quinlan'), wilson: profile('wilson', 'Willie Wilson'),
  alexiPlan: S('alexiforchi.com/alexiplan/', 'Campaign plan', 'Alexi Giannoulias campaign', 'Candidate site'),
  wttwSchools: S('news.wttw.com/2026/09/13/mayor-brandon-johnson-launches-reelection-campaign-vowing-we-can-t-go-backward', 'Mayor Brandon Johnson launches reelection campaign', 'WTTW News', 'News report'),
  wttwWilson: S('news.wttw.com/2026/09/23/chicago-mayoral-candidate-willie-wilson-hiring-police-cutting-taxes-and-balancing-budget', 'Willie Wilson on hiring police, cutting taxes, and balancing the budget', 'WTTW News', 'News report'),
  wttwDebt: S('news.wttw.com/2026/12/07/no-easy-answers-mayoral-candidates-staring-down-chicago-s-55-billion-debt-crisis', 'Mayoral candidates on Chicago’s debt', 'WTTW News', 'News report'),
  wttwRunning: S('news.wttw.com/2026/06/30/who-running-or-thinking-about-running-become-chicago-s-next-mayor', 'Who is running to become Chicago’s next mayor', 'WTTW News', 'News report'),
  bisnow: S('www.yahoo.com/news/politics/articles/where-chicagos-2027-mayoral-candidates-004036561.html', 'Where Chicago’s 2027 mayoral candidates stand on real estate', 'Bisnow, on Yahoo', 'News report'),
  sunPitch: S('chicago.suntimes.com/news/2026/11/13/chicago-mayoral-candidates-make-their-pitches-and-take-aim-at-brandon-johnson', 'Mayoral candidates make their pitches', 'Chicago Sun-Times', 'News report'),
  stadium: S('www.yahoo.com/news/politics/articles/chicago-mayoral-candidates-stances-bears-110000964.html', 'Mayoral candidates on a Bears stadium', 'Yahoo News', 'News report'),
  // Referenda
  councilVotes: S('www.yahoo.com/news/politics/articles/aldermanic-opposition-rams-referendum-questions-235700366.html', 'City Council votes to put three questions on the ballot', 'Yahoo News', 'News report'),
  sunReferenda: S('chicago.suntimes.com/city-hall/2026/07/22/advisory-referendums-city-council-battle-opposition-aldermen-mayor-brandon-johnson-tension', 'City Council battle over advisory referenda', 'Chicago Sun-Times', 'News report'),
  counselHistory: S('news.wttw.com/2024/07/08/yearslong-push-make-chicago-city-council-more-independent-falters', 'The push for a more independent City Council', 'WTTW News', 'News report'),
  counselRecord: S('chicago.councilmatic.org/legislation/r2026-0025457/', 'Resolution R2026-0025457', 'Chicago City Council records', 'Government record'),
  debt: S('www.cbsnews.com/chicago/news/chicago-city-employees-debt-unpaid-fines-fees-tickets', 'City workers’ unpaid fines, fees, and tickets', 'CBS News Chicago', 'News report'),
  // Group data
  housing: S('cmap.illinois.gov/wp-content/uploads/Chicago-Housing-Profile.pdf', 'Chicago housing profile, with 2019 to 2023 Census data', 'Chicago Metropolitan Agency for Planning', 'Government record'),
  earnings: S('datausa.io/profile/geo/chicago-il', 'Chicago profile, with 2024 Census data', 'Data USA', 'Research'),
  owners: S('www.urban.org/sites/default/files/publication/104802/chicago-housing-overview-preserving-affordability-and-expanding-accessibility.pdf', 'Chicago housing overview, with 2017 ownership data', 'Urban Institute', 'Research'),
  turnout: S('www.census.gov/newsroom/press-releases/2025/2024-presidential-election-voting-registration-tables.html', '2024 voting and registration tables', 'U.S. Census Bureau', 'Government record'),
  turnoutRace: S('usafacts.org/articles/how-many-americans-voted-in-2024/', 'How many Americans voted in 2024, from Census data', 'USAFacts', 'Research'),
  // Every state
  glossary: S('votebymail.gov/sites/default/files/glossary_files/Glossary_of_Election_Terms_EAC.pdf', 'Glossary of election terms', 'U.S. Election Assistance Commission', 'Government record'),
  deadlines: S('www.ncsl.org/elections-and-campaigns/voter-registration-deadlines', 'Voter registration deadlines (updated May 2026)', 'National Conference of State Legislatures', 'Research'),
  voterId: S('www.ncsl.org/elections-and-campaigns/voter-id', 'Voter ID laws (updated September 2026)', 'National Conference of State Legislatures', 'Research'),
  absentee: S('ballotpedia.org/Absentee_voting', 'Absentee and mail voting by state', 'Ballotpedia', 'Voter guide'),
  earlyStates: S('ballotpedia.org/Early_voting', 'Early voting by state', 'Ballotpedia', 'Voter guide'),
  vote: S('vote.gov/', 'Register to vote', 'U.S. government', 'Election office'),
  governors: S('en.wikipedia.org/wiki/2027_United_States_gubernatorial_elections', '2027 governor elections', 'Wikipedia', 'Voter guide'),
  year2027: S('en.wikipedia.org/wiki/2027_United_States_electoral_calendar', '2027 U.S. election calendar', 'Wikipedia', 'Voter guide'),
  federal: S('ballotpedia.org/Presidential_election,_2028', 'Presidential election, 2028', 'Ballotpedia', 'Voter guide'),
}
