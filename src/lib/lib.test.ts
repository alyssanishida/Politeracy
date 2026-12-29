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

const position = (issue_id: string, spectrum_value: number) => ({ candidate_id: 'x', issue_id, spectrum_value, summary: '', source_url: '' })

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
