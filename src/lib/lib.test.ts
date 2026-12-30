import { describe, expect, it } from 'vitest'
import { asksForAdvice, buildPrompt, DECLINE, readReply } from '../../supabase/functions/_shared/assistant'
import { LookupError, stateBallot, zipFrom } from '../data/place'
import { bundledRepository } from '../data/us/repository'
import { CANDIDATES } from '../data/us/candidates'
import { STATE_CODES, stateForZip } from '../data/us/states'
import type { Calculator } from '../data/types'
import { alignment, issueMatch } from './alignment'
import { answer, appAnswer } from './assistant'
import { electionTuesday, nextFederalElection } from './dates'
import { buildFacts } from './facts'
import { yearlyAmount } from '../components/MeasureTools'
import { ballotItems, biggestSplits, notesText, quickText } from './quick'
import { readingGrade, readingSeconds } from './reading'
import { parseRoute } from './router'
import congress from '../data/us/congress.json'
import counties from '../data/us/counties.json'
import { KEY_ISSUES, castVotes } from '../data/us/congress'
import { findOfficial, zipTable } from '../data/us/local'
import { STATE_MEASURES } from '../data/us/measures'
import { RACES } from '../data/us/races'
import { COVERAGE } from '../data/us/repository'
import { SITES, SITE_SOURCES } from '../data/us/sites'
import { readCivic } from './civic'
import { countyShapes, miles, project, type CountyFile } from './geo'
import { matchGroups, reasons, sortMatches, votePositions } from './match'
import { myDates, myRaces } from './mine'

const position = (issue_id: string, spectrum_value: number) => ({ candidate_id: 'x', issue_id, spectrum_value, summary: '', source_url: '', also: [] })

describe('alignment', () => {
  it('scores same answers 100 and opposite ends 0', () => {
    expect(issueMatch(4, 4)).toBe(100)
    expect(issueMatch(1, 10)).toBe(0)
    expect(Math.round(issueMatch(8, 6))).toBe(78)
  })
  it('averages shared issues and leaves out unknown positions', () => {
    const r = alignment({ a: 1, b: 5, c: 10, d: 3 }, [position('a', 1), position('b', 5), position('c', 1)])
    expect(r.percent).toBe(67)
    expect(r.missing).toEqual(['d'])
  })
  it('gives no score with fewer than 3 shared issues', () => {
    expect(alignment({ a: 1, b: 1 }, [position('a', 1), position('b', 1)]).percent).toBeNull()
  })
})

describe('dates', () => {
  it('finds the Tuesday after the first Monday', () => {
    expect(electionTuesday(2028, 11)).toBe('2028-11-07')
    expect(electionTuesday(2022, 11)).toBe('2022-11-08')
  })
  it('rolls to the next federal election', () => {
    expect(nextFederalElection('2026-12-27')).toBe('2028-11-07')
    expect(nextFederalElection('2028-11-07')).toBe('2030-11-05')
  })
})

describe('routes', () => {
  it('reads names, ids, and unknown pages', () => {
    expect(parseRoute('')).toEqual({ page: 'home' })
    expect(parseRoute('#candidate-dana-okafor')).toEqual({ page: 'candidate', id: 'dana-okafor' })
    expect(parseRoute('#nope')).toEqual({ page: 'not-found' })
  })
})

const chicago = (ward: string | null = null) => bundledRepository.findBallot('60601', ward)

describe('U.S. data', () => {
  it('backs every claim with a known source', async () => {
    const b = { ...(await chicago()), candidates: CANDIDATES }
    const e = b.election!
    const known = new Set(b.sources.map((s) => s.url))
    const used = [
      ...e.source_urls, e.lookup_url, e.ballot_source_url, ...b.upcoming.map((u) => u.source_url), ...b.rules.rules.map((x) => x.source_url), ...b.offices.map((o) => o.source_url),
      ...b.candidates.flatMap((c) => [c.source_url, ...(c.funding ? [c.funding.source_url] : []), ...c.record.map((x) => x.source_url)]), ...b.positions.map((p) => p.source_url),
      ...b.measures.flatMap((m) => [...m.sources, ...(m.who_source ? [m.who_source] : [])]), ...b.guide.map((g) => g.source_url), ...b.glossary.map((g) => g.source_url), ...b.group_facts.map((g) => g.source_url),
    ]
    expect(used.filter((u) => !known.has(u))).toEqual([])
    for (const p of b.positions) {
      expect(b.issues.some((i) => i.id === p.issue_id) && b.candidates.some((c) => c.id === p.candidate_id)).toBe(true)
      expect(p.spectrum_value).toBeGreaterThanOrEqual(1)
      expect(p.spectrum_value).toBeLessThanOrEqual(10)
    }
    for (const m of b.measures) expect(m.pros.length).toBe(m.cons.length)
    expect(new Set(b.candidates.map((c) => c.id)).size).toBe(b.candidates.length)
    for (const c of b.candidates) expect(c.id).toMatch(/^[a-z0-9-]+$/)
  })
  it('has no made-up content left', async () => {
    expect(JSON.stringify([await chicago('5'), CANDIDATES])).not.toMatch(/Riverton|Marlow|Jefferson|\.example/)
  })
  it('covers 50 wards and shows only the chosen one', async () => {
    expect(new Set(CANDIDATES.map((c) => c.ward).filter(Boolean)).size).toBe(50)
    expect((await chicago()).candidates.some((c) => c.ward)).toBe(false)
    const b = await chicago('12')
    expect(b.candidates.filter((c) => c.office_id === 'alderperson').map((c) => c.name)).toEqual(['Julia M. Ramirez', 'Claudia L. Zuno', 'Carlos Sanchez'])
    expect(b.offices.find((o) => o.by_ward)!.area).toBe('City Council, Ward 12')
  })
})

describe('any U.S. ZIP code', () => {
  it.each([['10001', 'NY'], ['90210', 'CA'], ['73301', 'TX'], ['20500', 'DC'], ['02108', 'MA'], ['06390', 'NY'], ['99501', 'AK'], ['96813', 'HI'], ['60302', 'IL'], ['83414', 'WY'], ['05501', 'MA'], ['33101', 'FL']])('%s is in %s', (zip, code) => {
    expect(stateForZip(zip).code).toBe(code)
  })
  it('has rules, a site, and a next election for every state', () => {
    expect(STATE_CODES).toHaveLength(51)
    const b = stateBallot('75201')
    expect(b.election).toBeNull()
    expect(b.rules.rules).toHaveLength(4)
    expect(b.upcoming.length).toBeGreaterThan(0)
    expect(b.sources.some((s) => s.url === b.rules.office_url)).toBe(true)
  })
  it('flags ZIP codes that cross a state line', () => expect(stateBallot('42223').also_in).toHaveLength(1))
  it('reads addresses and does not mistake a house number for a ZIP', () => {
    expect(zipFrom('12345 S Main St, Chicago, IL 60601-1234')).toBe('60601')
    expect(zipFrom(' 60601 ')).toBe('60601')
    expect(() => zipFrom('12345 S Main St, Chicago')).toThrow(LookupError)
    for (const zip of ['00901', '09012', '96201', '00000']) expect(() => stateBallot(zip)).toThrow(LookupError)
  })
})

describe('assistant', () => {
  it.each(['Who should I vote for?', 'How should I vote on Question 2?', 'Should I vote yes on Question 1?', 'Which candidate is better?', 'who would you vote for', 'Which candidate should I pick?', 'Tell me who to vote for', 'Can you recommend a candidate?'])('declines: %s', async (q) => {
    expect((await answer(q, [], await chicago(), {})).text).toBe(DECLINE)
  })
  it.each(['What does an alderperson do?', 'Explain Question 2 simply.', 'Should I vote by mail or in person?', 'How do I vote early?', 'What does a YES vote do?', 'What did Brandon Johnson vote for?'])('allows: %s', (q) => {
    expect(asksForAdvice(q)).toBe(false)
  })
  it('answers from app text with a source when there is no AI', async () => {
    const b = await chicago()
    expect(appAnswer('What does an alderperson do?', b).text).toContain('50 wards')
    expect(appAnswer('Explain Question 2 simply.', b).text).toContain('own lawyers')
    expect(appAnswer('What has Brandon Johnson said about schools?', b).text).toContain('Strongly disagree')
    expect(appAnswer('When do I need to register?', b).text).toContain('February 7')
    expect(appAnswer('Do I need ID to vote?', stateBallot('75201')).text).toContain('photo ID')
    expect(appAnswer('Can I vote by mail?', stateBallot('75201')).text).toContain('reason')
    expect(appAnswer('best pizza?', b).source_urls).toEqual([])
  })
  it('drops made-up sources and blocks advice in a reply', async () => {
    const { urls, system } = buildPrompt(buildFacts(await chicago()))
    expect(system).toContain('Alexi Giannoulias')
    expect(readReply({ answer: 'Fine.', sources: [1, 999] }, urls).source_urls).toEqual([urls[0]])
    expect(readReply({ answer: 'You should vote for them.', sources: [1] }, urls).text).toBe(DECLINE)
    expect(() => readReply({ sources: [] }, urls)).toThrow()
  })
})

describe('additions', () => {
  it('counts "more" twice and "less" half', () => {
    const p = [position('a', 1), position('b', 1), position('c', 1)]
    expect(alignment({ a: 1, b: 10, c: 1 }, p, { b: 2 }).percent).toBe(50)
    expect(alignment({ a: 1, b: 10, c: 1 }, p, { b: 0.5 }).percent).toBe(80)
  })
  it('keeps plain summaries at 8th grade or below and shows the ballot wording is harder', async () => {
    const b = await chicago()
    for (const m of b.measures) {
      expect(readingGrade(m.summary)).toBeLessThanOrEqual(8)
      expect(readingGrade(m.official_text)).toBeGreaterThan(readingGrade(m.summary))
    }
  })
  it('fits the quick ballot in 5 minutes', async () => {
    const b = await chicago()
    expect(ballotItems(b).reduce((s, i) => s + readingSeconds(quickText(b, i)), 0)).toBeLessThan(300)
  })
  it('works out yearly dollars', () => {
    const base = { question: '', min: 0, max: 0, step: 1, start: 0, result: '', note: '', source_url: '' }
    const rate: Calculator = { ...base, kind: 'rate', rate: 0.0025 }
    const wage: Calculator = { ...base, kind: 'wage', target: 16, hours_question: '' }
    expect(yearlyAmount(rate, 14000, 0)).toBeCloseTo(35)
    expect(yearlyAmount(wage, 12, 40)).toBe(8320)
    expect(yearlyAmount(wage, 20, 40)).toBe(0)
  })
  it('finds the widest splits, lists everyone, and writes notes', async () => {
    const b = await chicago()
    const running = b.candidates.filter((x) => x.office_id === 'mayor')
    const d = biggestSplits(b, running)
    expect(d).toHaveLength(3)
    for (const x of d) expect(x.agree.length + x.neutral.length + x.disagree.length + x.unknown.length).toBe(running.length)
    expect(notesText(b, { 'measure-1': 'yes', mayor: 'nee' })).toContain('Mayor, City of Chicago: Lisa Nee')
  })
  it('explains a word without an AI', async () => {
    expect(appAnswer('What is a provisional ballot?', await chicago()).text).toContain('backup ballot')
  })
})

const find = (zip: string) => bundledRepository.findBallot(zip, null)

describe('cross-checking', () => {
  it('has two publishers behind every fact, and knows every link', async () => {
    const b = { ...(await chicago()), candidates: CANDIDATES }
    const publisher = new Map(b.sources.map((s) => [s.url, s.publisher]))
    const two = (what: string, urls: string[]) => {
      expect(urls.filter((u) => !publisher.has(u)), what).toEqual([])
      expect(new Set(urls.map((u) => publisher.get(u))).size, what).toBeGreaterThanOrEqual(2)
    }
    for (const r of RACES) two(r.id, r.source_urls)
    for (const m of [...b.measures, ...STATE_MEASURES]) two(m.id, m.sources)
    for (const c of b.candidates.filter((x) => x.background)) {
      two(c.id, [c.source_url, ...c.also])
      for (const x of c.record) two(x.text, [x.source_url, ...(x.also ?? [])])
      if (c.funding) two(`${c.id} money`, [c.funding.source_url, ...(c.funding.also ?? [])])
    }
    // Only a campaign's own written answer may stand alone.
    for (const p of b.positions) if (!p.summary.startsWith('The campaign answered')) two(p.summary, [p.source_url, ...p.also])
    for (const code of STATE_CODES) {
      const s = stateBallot({ TX: '75201', NY: '10001', OK: '73102', LA: '70112', FL: '33602' }[code] ?? '60601')
      for (const r of s.rules.rules) two(r.title, [r.source_url, ...r.also])
      for (const u of s.upcoming) two(u.name, [u.source_url, ...(u.also ?? [])])
    }
    for (const m of [...b.measures, ...STATE_MEASURES]) for (const x of [...m.voices, ...m.groups]) expect(publisher.has(x.source_url), x.source_url).toBe(true)
    two('voting places', SITE_SOURCES.map((x) => x.url))
  })
  it('keeps every measure at 8th grade or below, with both outcomes and a balanced list of voices', async () => {
    for (const m of [...(await chicago()).measures, ...STATE_MEASURES]) {
      for (const t of [m.summary, m.if_passes.join(' '), m.if_fails.join(' '), m.voices.map((v) => v.says).join(' ') || 'None.', m.groups.map((g) => g.text).join(' ')]) expect(readingGrade(t), t).toBeLessThanOrEqual(8)
      expect(m.if_passes.length && m.if_fails.length && m.groups.length).toBeTruthy()
      expect(m.voices.some((v) => v.side === 'for')).toBe(m.voices.some((v) => v.side === 'against'))
    }
  })
})

describe('every ZIP code', () => {
  it('has a district, two senators, and a county for each one', async () => {
    const z = await zipTable()
    expect(z.zip.length).toBe(COVERAGE.zips)
    expect(Object.keys(congress.seats).length + Object.values(congress.senators).flat().length).toBe(COVERAGE.members)
    const seats = new Set(Object.keys(congress.seats))
    const bad = [...z.index].filter(([, i]) => !z.districts[z.cd[i]].split(' ').every((d) => seats.has(d)))
    expect(bad.map(([zip]) => zip)).toEqual([])
  })
  it.each([['60601', 'house-il-7', 'Chicago'], ['99501', 'house-ak-0', 'Anchorage'], ['53703', 'house-wi-2', 'Madison'], ['20001', 'house-dc-0', 'Washington'], ['82001', 'house-wy-0', 'Cheyenne']])('%s has %s', async (zip, id, city) => {
    const { local } = await find(zip)
    expect(local!.officials.map((o) => o.id)).toContain(id)
    expect(local!.city).toBe(city)
    expect(local!.officials.filter((o) => o.office === 'U.S. Senate')).toHaveLength(zip === '20001' ? 0 : 2)
  })
  it('shows city races only in that city, and keeps dates in order', async () => {
    const tampa = await find('33602')
    expect(myRaces(tampa).find((r) => r.name === 'Mayor')!.people.map((p) => p.name)).toContain('Lynn Hurtak')
    expect(myRaces(await find('32801')).some((r) => r.area.includes('Tampa'))).toBe(false)
    const days = myDates(await find('73102'), '2026-12-30').map((d) => d.day)
    expect(days).toContain('2027-04-06')
    expect(days).toEqual([...days].sort())
  })
  it('says so when a ZIP code is not on the Census map', async () => {
    const { local } = await find('73301')
    expect([local!.point, local!.districts]).toEqual([null, []])
    expect((await find('20500')).local!.districts).toEqual(['DC-0'])
  })
})

describe('matching', () => {
  it('turns real votes into the right side of each statement', async () => {
    const o = (await findOfficial('house-il-5'))!
    expect(castVotes(o)).toHaveLength(KEY_ISSUES.length)
    const overdraft = castVotes(o).find((v) => v.issue.id === 'us-overdraft')!
    expect([overdraft.vote, overdraft.agrees]).toEqual(['No', true])
    expect(votePositions(o).find((p) => p.issue_id === 'us-overdraft')!.spectrum_value).toBe(10)
    expect(await findOfficial('house-zz-9')).toBeUndefined()
  })
  it('starts in ballot order, and sorts by match only when asked', async () => {
    const b = await chicago()
    const [city, nation] = matchGroups(b, { 'employer-tax': 10, 'property-tax': 1, police: 1, 'us-iran': 10, 'us-overdraft': 10, 'us-detention': 1 }, {})
    expect(sortMatches(city.people, false).map((p) => p.name)[0]).toBe('John Kelly')
    const scores = sortMatches(city.people, true).map((p) => p.result.percent ?? -1)
    expect(scores).toEqual([...scores].sort((x, y) => y - x))
    expect(nation.answered).toBe(3)
    expect(nation.people.map((p) => p.name)).toContain('Mike Quigley')
    const r = reasons(nation.people.find((p) => p.name === 'Mike Quigley')!.result)
    expect([r.same.length, r.apart.length]).toEqual([3, 0])
  })
})

describe('map', () => {
  it('measures miles and draws county outlines', () => {
    expect(miles([41.882, -87.628], [41.882, -87.628])).toBe(0)
    expect(miles([41.8781, -87.6298], [43.0389, -87.9065])).toBeCloseTo(81.500, 0)
    expect(project([40, -90])([41, -90]).map(Math.round)).toEqual([0, -69])
    const [cook] = countyShapes(counties as unknown as CountyFile, (id) => id === '17031')
    expect(cook.name).toBe('Cook')
    expect(cook.rings.flat().every(([lat, lng]) => lat > 41.300 && lat < 42.300 && lng > -88.500 && lng < -87.300)).toBe(true)
  })
  it('puts every voting place inside Chicago', () => {
    expect(SITES).toHaveLength(50)
    for (const s of SITES) expect(s.point[0] > 41.640 && s.point[0] < 42.030 && s.point[1] > -87.860 && s.point[1] < -87.520, s.name).toBe(true)
  })
  it('reads a reply from the voting place service', () => {
    const places = readCivic({ pollingLocations: [{ address: { locationName: 'Library', line1: '1 Main St', city: 'Tampa', state: 'FL', zip: '33602' }, pollingHours: '7 to 7', latitude: 27.900, longitude: -82.400 }], dropOffLocations: [{ address: { line1: '2 Main St' } }] })
    expect(places).toEqual([{ kind: 'Election Day', name: 'Library', address: '1 Main St, Tampa, FL, 33602', hours: '7 to 7', point: [27.900, -82.400] }, { kind: 'Ballot drop box', name: 'Voting place', address: '2 Main St', hours: '', point: null }])
    expect(readCivic({})).toEqual([])
  })
})
