import type { Official, Source } from '../types.ts'

const src = (url: string, title: string, publisher: string, kind: Source['kind']): Source => ({ url: `https://${url}`, title, publisher, kind, checked_on: '2026-12-30' })
const news = (url: string, title: string, publisher: string) => src(url, title, publisher, 'News report')
type Roll = { chamber: 'house' | 'senate'; day: string; result: string; url: string }
const house = (year: number, roll: number, day: string, result: string): Roll => ({ chamber: 'house', day, result, url: `https://clerk.house.gov/Votes/${year}${String(roll).padStart(3, '0')}` })
const senate = (session: 1 | 2, vote: number, day: string, result: string): Roll => ({ chamber: 'senate', day, result, url: `https://www.senate.gov/legislative/LIS/roll_call_votes/vote119${session}/vote_119_${session}_${String(vote).padStart(5, '0')}.htm` })

/** One statement in the national quiz, and the real vote in each chamber that it comes from. */
export interface KeyIssue {
  id: string
  name: string
  statement: string
  plain: string
  bill: string
  /** Does a YES vote support the statement? */
  yes_agrees: boolean
  /** What a YES vote meant. */
  yes_meant: string
  house: Roll
  senate: Roll
  news: Source[]
}

/** In the same order as the letters in each member's `votes`, which come from scripts/data/key_votes.json. */
export const KEY_ISSUES: KeyIssue[] = [
  {
    id: 'us-detention', name: 'Holding people charged with theft', statement: 'Immigrants without legal status who are charged with theft or similar crimes should be held by the government while their case goes on.', plain: 'This covers people who are charged but not yet found guilty.',
    bill: 'Laken Riley Act', yes_agrees: true, yes_meant: 'hold these immigrants in custody',
    house: house(2025, 23, '2025-01-22', 'Passed, 263 to 156'), senate: senate(1, 7, '2025-01-20', 'Passed, 64 to 35'),
    news: [news('www.npr.org/2025/01/22/nx-s1-5253926/congress-laken-riley-act', 'Congress passes the Laken Riley Act', 'NPR'), news('www.axios.com/2025/01/29/laken-riley-act-what-to-know-trump-immigration-law', 'What to know about the Laken Riley Act', 'Axios')],
  },
  {
    id: 'us-citizenship', name: 'Proof of citizenship to vote', statement: 'People should have to show papers that prove they are citizens to register, and a photo ID to vote.', plain: 'Papers could be a passport or a birth certificate. Only citizens may vote in federal elections now, and people swear to it when they sign up.',
    bill: 'SAVE America Act', yes_agrees: true, yes_meant: 'move the bill forward',
    house: house(2026, 69, '2026-02-11', 'Passed, 218 to 213'), senate: senate(2, 57, '2026-03-17', 'Agreed to start debate, 51 to 48'),
    news: [news('www.yahoo.com/news/articles/house-passes-save-america-act-002906800.html', 'House passes the SAVE America Act', 'Yahoo News'), news('www.yahoo.com/news/articles/save-act-senate-vote-51-223135360.html', 'SAVE Act Senate vote', 'Yahoo News')],
  },
  {
    id: 'us-taxes-medicaid', name: 'Tax cuts and Medicaid', statement: 'Congress should keep the 2017 tax cuts, even if it means spending less on Medicaid.', plain: 'Medicaid is health insurance for people with low incomes or disabilities. This bill did many other things too.',
    bill: 'One Big Beautiful Bill Act', yes_agrees: true, yes_meant: 'pass the tax and spending bill',
    house: house(2025, 190, '2025-07-03', 'Passed, 218 to 214'), senate: senate(1, 372, '2025-07-01', 'Passed, 50 to 50, with the vice president breaking the tie'),
    news: [news('www.cbsnews.com/news/whats-in-trump-big-beautiful-bill-senate-version/', 'What’s in the bill', 'CBS News'), news('www.yahoo.com/news/10-million-more-people-uninsured-185400562.html', 'What the bill could do to health coverage', 'Yahoo News')],
  },
  {
    id: 'us-insurance-help', name: 'Help paying for health insurance', statement: 'The government should keep paying extra to lower the cost of Affordable Care Act health plans.', plain: 'People who buy their own insurance, not through a job, can get this help. The extra part was temporary.',
    bill: '3-year extension of health insurance help', yes_agrees: true, yes_meant: 'keep the extra help for 3 years',
    house: house(2026, 11, '2026-01-08', 'Passed, 230 to 196'), senate: senate(1, 644, '2025-12-11', 'Did not move forward, 51 to 48. It needed 60'),
    news: [news('www.aha.org/news/headline/2026-01-09-house-passes-bill-extending-enhanced-premium-tax-credits', 'House passes bill extending premium tax credits', 'American Hospital Association'), news('whyy.org/articles/senate-rejects-health-care-subsidies-extension-affordable-care-act', 'Senate rejects extension', 'WHYY')],
  },
  {
    id: 'us-canada-tariffs', name: 'Tariffs on Canada', statement: 'Congress should end the emergency order that put tariffs on goods from Canada.', plain: 'A tariff is a tax on things brought in from another country.',
    bill: 'Resolution to end the Canada emergency', yes_agrees: true, yes_meant: 'end the emergency order',
    house: house(2026, 65, '2026-02-11', 'Passed, 219 to 211'), senate: senate(1, 598, '2025-10-29', 'Passed, 50 to 46'),
    news: [news('www.cfr.org/articles/the-house-votes-to-rein-in-trumps-canada-tariffs', 'The House votes on Canada tariffs', 'Council on Foreign Relations'), news('www.cbsnews.com/news/senate-trump-tariffs-canada', 'Senate votes on Canada tariffs', 'CBS News')],
  },
  {
    id: 'us-iran', name: 'War powers and Iran', statement: 'U.S. forces should stop fighting Iran unless Congress votes to allow it.', plain: 'The Constitution gives Congress the power to declare war. The president commands the military.',
    bill: 'Iran war powers resolution', yes_agrees: true, yes_meant: 'take U.S. forces out of fighting with Iran',
    house: house(2026, 199, '2026-06-03', 'Passed, 215 to 208'), senate: senate(2, 184, '2026-06-23', 'Passed, 50 to 48'),
    news: [news('www.upi.com/Top_News/US/2026/06/24/Senate-Trump-war-powers/3281782276536/', 'Senate votes on war powers', 'UPI'), src('www.asil.org/ilib/congress-passes-resolution-to-end-the-united-states-involvement-in-iran/', 'Congress passes Iran resolution', 'American Society of International Law', 'Research')],
  },
  {
    id: 'us-overdraft', name: 'Bank overdraft fees', statement: 'Large banks should have a $5 limit on most overdraft fees.', plain: 'A bank charges this fee when you spend more than you have in your account.',
    bill: 'Resolution to cancel the overdraft fee rule', yes_agrees: false, yes_meant: 'cancel the $5 limit',
    house: house(2025, 96, '2025-04-09', 'Passed, 217 to 211'), senate: senate(1, 153, '2025-03-27', 'Passed, 52 to 48'),
    news: [news('bankingjournal.aba.com/2025/04/house-votes-to-reverse-cfpb-overdraft-rule/', 'House votes to reverse overdraft rule', 'ABA Banking Journal')],
  },
  {
    id: 'us-gas-cars', name: 'California’s gas car rule', statement: 'California should be allowed to phase out sales of new gas-only cars by 2035.', plain: 'California needs federal permission to set its own car pollution rules. Some other states copy them.',
    bill: 'Resolution to cancel California’s permission', yes_agrees: false, yes_meant: 'cancel California’s permission',
    house: house(2025, 114, '2025-05-01', 'Passed, 246 to 164'), senate: senate(1, 277, '2025-05-22', 'Passed, 51 to 44'),
    news: [news('www.cbsnews.com/amp/news/senate-gop-set-to-revoke-californias-car-emissions-standards-nuclear-option', 'Senate votes on California’s car standards', 'CBS News')],
  },
  {
    id: 'us-foreign-aid', name: 'Foreign aid and public media', statement: 'Congress should take back about $9 billion it had set aside for foreign aid and for public TV and radio.', plain: 'Public media includes PBS and NPR stations.',
    bill: 'Rescissions Act of 2025', yes_agrees: true, yes_meant: 'take the money back',
    house: house(2025, 168, '2025-06-12', 'Passed, 214 to 212'), senate: senate(1, 411, '2025-07-17', 'Passed, 51 to 48'),
    news: [news('www.pbs.org/newshour/politics/house-gives-final-approval-to-trumps-9-billion-cut-to-public-broadcasting-and-foreign-aid', 'House gives final approval to $9 billion cut', 'PBS News'), news('www.cbsnews.com/news/senate-approves-rescissions-foreign-aid-public-media', 'Senate approves cuts', 'CBS News')],
  },
  {
    id: 'us-stablecoins', name: 'Digital money rules', statement: 'The government should set rules that let companies offer digital money tied to the dollar.', plain: 'This kind of digital money is called a stablecoin.',
    bill: 'GENIUS Act', yes_agrees: true, yes_meant: 'set these rules',
    house: house(2025, 200, '2025-07-17', 'Passed, 308 to 122'), senate: senate(1, 318, '2025-06-17', 'Passed, 68 to 30'),
    news: [news('www.npr.org/2025/07/17/nx-s1-5451413/crypto-week-stablecoin-genius-act-trump', 'Congress passes stablecoin bill', 'NPR')],
  },
  {
    id: 'us-school-sports', name: 'School sports teams', statement: 'Transgender girls and women should not be allowed on girls’ and women’s school sports teams.', plain: 'The bill would take federal money from schools that allow it.',
    bill: 'Protection of Women and Girls in Sports Act', yes_agrees: true, yes_meant: 'set this limit for schools',
    house: house(2025, 12, '2025-01-14', 'Passed, 218 to 206'), senate: senate(1, 100, '2025-03-03', 'Did not move forward, 51 to 45. It needed 60'),
    news: [news('www.cbsnews.com/news/senate-democrats-block-bill-ban-transgender-students-girls-sports', 'Senate vote on school sports bill', 'CBS News'), news('missouriindependent.com/2025/03/03/repub/u-s-senate-democrats-block-bill-banning-transgender-athletes-from-womens-school-sports/', 'Senate vote on school sports bill', 'Missouri Independent')],
  },
  {
    id: 'us-born-alive', name: 'Care after an abortion attempt', statement: 'Congress should add criminal penalties for health workers who do not give full medical care to a baby born alive after an attempted abortion.', plain: 'People who back the bill say it protects these babies. People against it say the law already requires care.',
    bill: 'Born-Alive Abortion Survivors Protection Act', yes_agrees: true, yes_meant: 'add these penalties',
    house: house(2025, 27, '2025-01-23', 'Passed, 217 to 204'), senate: senate(1, 11, '2025-01-22', 'Did not move forward, 52 to 47. It needed 60'),
    news: [src('www.govinfo.gov/content/pkg/CREC-2025-01-23/html/CREC-2025-01-23-pt1-PgH347.htm', 'Congressional Record, January 23, 2025', 'U.S. Congress', 'Government record'), news('virginiamercury.com/2025/01/22/repub/first-abortion-related-bill-pushed-in-gop-led-congress-blocked-by-senate-democrats/', 'Senate vote on abortion-related bill', 'Virginia Mercury')],
  },
]

export const RECORD = {
  voteview: src('voteview.com/data', 'Votes and members of the 119th Congress', 'Voteview, UCLA', 'Research'),
  clerk: src('clerk.house.gov/Votes', 'House roll call votes', 'U.S. House Clerk', 'Government record'),
  senate: src('www.senate.gov/legislative/votes_new.htm', 'Senate roll call votes', 'U.S. Senate', 'Government record'),
  misconduct: src('www.govtrack.us/misconduct', 'Legislator misconduct database', 'GovTrack', 'Research'),
  members: src('github.com/unitedstates/congress-legislators', 'Members of the U.S. Congress', 'The @unitedstates project', 'Research'),
  districts: src('www.census.gov/programs-surveys/decennial-census/about/rdo/congressional-districts.html', 'Districts for the 120th Congress', 'U.S. Census Bureau', 'Government record'),
}
const rollTitle = (k: KeyIssue, r: Roll) => src(r.url.replace('https://', ''), `${r.chamber === 'house' ? 'House' : 'Senate'} vote on the ${k.bill}`, r.chamber === 'house' ? 'U.S. House Clerk' : 'U.S. Senate', 'Government record')
export const CONGRESS_SOURCES: Source[] = [...Object.values(RECORD), ...KEY_ISSUES.flatMap((k) => [rollTitle(k, k.house), rollTitle(k, k.senate), ...k.news])]

/** Half of all members missed fewer votes than this, and half missed more. Same idea for votes with their own party. */
export const TYPICAL = { house: { missed: 1.7, along: 98.2 }, senate: { missed: 2.4, along: 98.9 } }

export interface CastVote { issue: KeyIssue; roll: Roll; vote: 'Yes' | 'No' | 'Present' | 'Missed'; agrees: boolean | null }
/** The key votes on record for one member. `agrees` says whether the vote fits the quiz statement. */
export function castVotes(o: Official): CastVote[] {
  return KEY_ISSUES.flatMap((issue, i): CastVote[] => {
    const v = o.votes[i]
    if (!v || v === ' ') return []
    return [{ issue, roll: issue[o.chamber], vote: ({ Y: 'Yes', N: 'No', P: 'Present', '-': 'Missed' } as const)[v as 'Y'], agrees: v === 'Y' || v === 'N' ? (v === 'Y') === issue.yes_agrees : null }]
  })
}
export const PARTY: Record<string, string> = { D: 'Democrat', R: 'Republican', I: 'Independent' }
