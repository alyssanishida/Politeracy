import type { Candidate } from '../types'
import { SRC } from './sources'

const PARTY = 'No party on the ballot'
const PENDING = 'As of December 23, 2026, someone had challenged this candidate’s petition papers. The case was still open.'

type Full = [id: string, name: string, job: string, website: string | null, cash: number | null, pending: boolean, source: string, background: string, experience: [string, string][], record?: [string, string][]]
const mayor: Full[] = [
  ['kelly', 'John Kelly', 'Lobbyist and business owner', 'johnkellyforchi.com', 2522825, true, SRC.kelly.url, 'John Kelly owns All-Circo Inc., a lobbying firm, and co-owns Sentinel Security. This is Kelly’s first run for office.', [['About 30 years', 'Owner, All-Circo Inc.'], ['Earlier', 'Illinois Attorney General’s office']]],
  ['giannoulias', 'Alexi Giannoulias', 'Illinois Secretary of State', 'alexiforchi.com', 19152632, false, SRC.giannoulias.url, 'Alexi Giannoulias is the Illinois Secretary of State and a former state treasurer. Giannoulias lost a race for U.S. Senate in 2010.', [['2023 to now', 'Illinois Secretary of State'], ['2011 to 2015', 'Chair, Illinois Community College Board'], ['2007 to 2011', 'Illinois State Treasurer']], [['Would back public help for a stadium only if it uses money the stadium itself brings in, matched by private money.', SRC.stadium.url]]],
  ['brewer', 'Matt Brewer', 'Attorney', 'mattbrewer.com', null, false, SRC.brewer.url, 'Matt Brewer is a partner at the law firm Bartlit Beck. Brewer served on the board of the Chicago Housing Authority and co-owns The Wieners Circle.', [['2008 to now', 'Attorney, Bartlit Beck'], ['2013 to 2026', 'Board member, Chicago Housing Authority. Chair from 2025 until removed by the mayor in April 2026']]],
  ['wilson', 'Willie L. Wilson', 'Business owner', 'williewilson2027.com', 48453, false, SRC.wilson.url, 'Willie Wilson founded Omar Medical Supplies and used to own McDonald’s restaurants. Wilson ran for mayor in 2015, 2019, and 2023.', [['1997 to now', 'Founder, Omar Medical Supplies'], ['Earlier', 'Owner of McDonald’s restaurants']], [['Has proposed turning schools with few students into business incubators.', SRC.wttwDebt.url]]],
  ['quigley', 'Mike Quigley', 'U.S. Representative', 'quigleyforchicago.com', 343482, false, SRC.quigley.url, 'Mike Quigley has served in the U.S. House since 2009, for the 5th District of Illinois. Quigley was a Cook County commissioner before that.', [['2009 to now', 'U.S. Representative, Illinois 5th District'], ['1998 to 2009', 'Cook County commissioner']]],
  ['johnson', 'Brandon Johnson', 'Mayor of Chicago', 'brandonforchicago.com', 379471, true, SRC.johnson.url, 'Brandon Johnson has been mayor since 2023. Johnson was a public school teacher, a Chicago Teachers Union organizer, and a Cook County commissioner.', [['2023 to now', 'Mayor of Chicago'], ['2018 to 2023', 'Cook County commissioner'], ['2011 to 2023', 'Organizer, Chicago Teachers Union'], ['From 2007', 'Chicago Public Schools teacher']], [['Signed a law that gives workers 10 days of paid leave.', SRC.johnson.url], ['Backed a law that phases out lower pay for tipped workers.', SRC.johnson.url], ['Brought back the city’s Department of Environment.', SRC.johnson.url], ['Proposed a tax on large employers for each worker. The City Council turned it down.', SRC.johnson.url]]],
  ['mendoza', 'Susana A. Mendoza', 'Illinois Comptroller', 'susanamendoza.com', 1728015, false, SRC.mendoza.url, 'Susana Mendoza has been the Illinois comptroller since 2016. That term ends in January 2027. Mendoza ran for mayor in 2019 and came in fifth.', [['2016 to now', 'Illinois Comptroller'], ['2011 to 2016', 'Chicago City Clerk'], ['2001 to 2011', 'Illinois state representative']], [['Oversaw paying down a $16.7 billion stack of unpaid state bills.', SRC.mendoza.url], ['The state’s Rainy Day Fund grew from about $48,000 to nearly $2.3 billion during Mendoza’s time in office.', SRC.mendoza.url]]],
  ['nee', 'Lisa Nee', 'Health care and policy adviser', 'lisaneeforchicago.com', 50697, false, SRC.nee.url, 'Lisa Nee is a former heart doctor. Nee reported problems with care at the Hines VA hospital as a whistleblower, and later worked at Genentech.', [['2025 to now', 'Independent health care and public policy adviser'], ['2020 to 2025', 'Medical affairs and strategy, Genentech'], ['2011 to 2013', 'Director of women’s cardiovascular medicine, Hines VA Hospital']]],
  ['quinlan', 'William J. “Bill” Quinlan', 'Attorney', 'quinlanforchicago.com', 204215, true, SRC.quinlan.url, 'Bill Quinlan owns the Quinlan Law Firm. Quinlan was the top lawyer for Governor Rod Blagojevich’s office and chairs the board of Lawrence Hall.', [['Now', 'Owner, Quinlan Law Firm'], ['2005 to 2008', 'General counsel to Governor Rod Blagojevich']]],
  ['pappas', 'Maria Pappas', 'Cook County Treasurer', 'pappasformayor.com', null, false, SRC.pappas.url, 'Maria Pappas has been the Cook County treasurer since 1998. Pappas has a law degree and a Ph.D.', [['1998 to now', 'Cook County Treasurer'], ['1990 to 1998', 'Cook County commissioner']]],
  ['holberg', 'Joe Holberg', 'Business founder', 'joeforchicago.com', 1059551, false, SRC.holberg.url, 'Joe Holberg started a financial wellness company and taught math with Teach For America. Holberg loaned the campaign $400,000.', [['2023 to 2025', 'Mariner'], ['2015 to 2023', 'Founder and CEO, Holberg Financial, later Spring'], ['2011 to 2013', 'Math teacher, Teach For America']]],
  ['ma', 'Zoe X. Ma', 'Real estate developer', 'zoemaformayor.com', null, true, SRC.ma.url, 'Zoe Ma develops and manages real estate. Ma came to the U.S. about 30 years ago and studied at the University of Illinois Chicago.', [['2011 to now', 'Real estate developer and manager']], [['Supports a guaranteed income program.', SRC.wttwRunning.url]]],
  ['carter-walters', 'Danielle Carter-Walters', 'Small business owner', 'dannicformayor.com', null, true, SRC.carter.url, 'Danielle Carter-Walters owns a personal training business. Carter-Walters is a co-founder and vice president of the group Chicago Flips Red.', [['Now', 'Personal training business owner'], ['Now', 'Vice president, Chicago Flips Red']]],
  ['cardenas', 'George A. Cardenas', 'Cook County Board of Review commissioner', 'cardenas4chicago.com', 106174, false, SRC.cardenas.url, 'George Cardenas serves on the board that hears property tax appeals. Cardenas was the 12th Ward alderman for 19 years and is a Navy veteran.', [['2022 to now', 'Commissioner, Cook County Board of Review'], ['2003 to 2022', 'Alderman, 12th Ward']], [['Abstained on the 2008 deal to lease the city’s parking meters.', SRC.cardenas.url]]],
]
const clerk: Full[] = [
  ['valencia', 'Anna M. Valencia', 'City Clerk', null, null, false, SRC.valencia.url, 'Anna Valencia has been city clerk since 2017. Valencia ran for Illinois Secretary of State in 2022.', [['2017 to now', 'Chicago City Clerk']], [['Set up the CityKey program, a city ID card open to all residents. It began in 2018.', SRC.clerkBio.url]]],
]
const treasurer: Full[] = [
  ['conyears-ervin', 'Melissa Conyears-Ervin', 'City Treasurer', null, null, false, SRC.conyears.url, 'Melissa Conyears-Ervin has been city treasurer since 2019 and was a state representative before that. Conyears-Ervin ran for U.S. House in 2024 and 2026.', [['2019 to now', 'Chicago City Treasurer'], ['2017 to 2019', 'Illinois state representative']], [['Agreed in 2025 to pay a $30,000 fine to settle city ethics charges about firing workers and using city resources. Conyears-Ervin did not admit wrongdoing.', SRC.wttwEthics.url]]],
  ['leon', 'Bruce Leon', 'Business founder', null, null, false, SRC.leon.url, 'Bruce Leon started the staffing services company Tandem HR and sold it in 2020. Leon ran for the school board in 2024 and came in second.', [['2024 to now', '50th Ward Democratic committeeperson'], ['1997 to 2020', 'Founder, Tandem HR']]],
]
const full = (office_id: string, rows: Full[]): Candidate[] => rows.map(([id, name, occupation, site, cash, pending, source_url, background, experience, record], i) => ({
  id, office_id, ward: null, name, party: PARTY, incumbent: ['johnson', 'valencia', 'conyears-ervin'].includes(id), ballot_order: i + 1, occupation, background,
  experience: experience.map(([years, role]) => ({ years, role })), record: (record ?? []).map(([text, url]) => ({ text, source_url: url })),
  website: site && `https://${site}`, status: pending ? PENDING : '',
  funding: cash === null ? null : { cash, as_of: '2026-09-30', source_url: SRC.cash.url }, source_url,
}))

/** One line per ward, in the Board's order. * holds the seat now. ? had an open petition challenge on December 22, 2026. */
const WARDS = `
Daniel La Spata*, Laura Yepez, Bill Thanoukos
Brian Hopkins*?, Richard Omoniyi-Shoyoola?
Pat Dowell*, Raheem Uqdah
Lamont J. Robinson*
Desmon C. Yancy*, Ryan Greenlaw
Allyson Renee Scrutchens, William E. Hall*?
Gregory I. Mitchell*, Nathaniel A. Pendleton?, Samuel C. Sparks?, Cher Phillips?
Michelle A. Harris*, Ruthie Moore, Brittney Bee Gault
Anthony A. Beale*?, Kenny Williams
Peter Chico*
Nicole Lee*
Julia M. Ramirez*, Claudia L. Zuno, Carlos Sanchez?
Al Cacciottolo
Jeylu B. Gutierrez*, Raul Reyes
Raymond A. Lopez*
Shenina Fletcher, Stephanie D. Coleman*
David H. Moore*, Timothy “Tim” Thomas Jr., Raynetta Greenleaf, James “Baldie” Steward?
Derrick G. Curtis*, Joshua Barksdale, M. Artemiza “Tammy” Chavez?, Glenford Flowers Jr.?, Nicole Allison?
Erin Healy Ross, Jillian Robinson?, Bob Murphy
Jeanette B. Taylor*, Andre Smith?, Jennifer O. Maddox, Jarquetta Egeston
Ronnie L. Mosley*
Elianne “Ely” Bahena
Leonardo Rojas-Banda, Silvana Tabares*
Monique L. Scott*, Kiisha Smith?
Leonardo “Leo” Quintero, Aida Flores, Miguel Chacon, Byron Sigcho-Lopez*, Nubia Batista Willman
Jessica “Jessie” Fuentes*, Angee Gonzalez Rodriguez
Walter “Red” Burnett*, Mary Eason?, Nate Cornell, Dan Olas
Jason C. Ervin*
Chris Taliaferro*, James Morgan?
Ruth Cruz*, Juritzy “Judy” Velez
Felix Cardona Jr.*, Alonso Zaragoza?
Scott Waguespack*, Patrick Gilsenan
Rossana Rodríguez Sánchez*, Maria Gordils, Michael Mogan?
Bill Conway*, Nathan Bean?
Daniel Tobon, Anthony Joel Quezada*, Omari Bektemba
Gilbert “Gil” Villegas*
Emma M. Mitts*, Carmelita P. Earls?, Howard Ray
Agnieszka Kozielska, Nicholas Sposato*
Samantha “Sam” Nugent*
Andre Vasquez*
Anthony V. Napolitano*
Brendan Reilly*, Deborah Lane?
Timmy Knudsen*
Bennett R. Lawson*, Dennis “DJ” Doran, Kalen Luciano
James “Jim” Gardiner*, S Gronkiewicz-Doran, Leah Cunningham Pouw
Abdallah J. Alkodah, Angela Clay*, Onita Patricias Ann Mack, Nicole A. Edelman
Matt Martin*
Leni Manaa-Hoppenworth*, Troy McMillan, Justin Carmien
Maria Hadden*, William “Bill” Morton, Peter Normand, Dongbo Mark Su
Debra Silverstein*`.trim().split('\n')

const slug = (s: string) => s.normalize('NFD').replace(/[^\w\s-]/g, '').trim().toLowerCase().replace(/\s+/g, '-')
const alderpersons: Candidate[] = WARDS.flatMap((line, w) => line.split(', ').map((entry, i) => {
  const name = entry.replace(/[*?]+$/, '')
  return {
    id: `ward-${w + 1}-${slug(name)}`, office_id: 'alderperson', ward: String(w + 1), name, party: PARTY, incumbent: entry.includes('*'), ballot_order: i + 1,
    occupation: '', background: '', experience: [], record: [], website: null, funding: null, source_url: SRC.list.url,
    status: entry.endsWith('?') ? PENDING.replace('23', '22') : '',
  }
}))
export const CANDIDATES: Candidate[] = [...full('mayor', mayor), ...full('clerk', clerk), ...full('treasurer', treasurer), ...alderpersons]
