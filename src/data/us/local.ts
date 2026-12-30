import type { LocalInfo, Official, Source } from '../types.ts'
import { toDay } from '../../lib/dates.ts'
import { CONGRESS_SOURCES } from './congress.ts'
import { RACE_SOURCES, racesFor } from './races.ts'
import { SITE_SOURCES } from './sites.ts'
import { stateForZip, stateName } from './states.ts'

const S = (url: string, title: string, publisher: string): Source => ({ url: `https://${url}`, title, publisher, kind: 'News report', checked_on: '2026-12-30' })
const GOV = [S('www.multistate.us/elections/governors.html', '2026 governor elections', 'MultiState'), S('www.governing.com/politics/meet-the-new-governors', 'Meet the new governors', 'Governing')]
export const LOCAL_SOURCES: Source[] = [...CONGRESS_SOURCES, ...RACE_SOURCES, ...GOV, ...SITE_SOURCES]

/** * means elected in November 2026 and new to the office. */
const GOVERNORS = 'AL Tommy Tuberville* R|AK Jonathan Kreiss-Tomkins* D|AZ Katie Hobbs D|AR Sarah Huckabee Sanders R|CA Xavier Becerra* D|CO Phil Weiser* D|CT Ned Lamont D|DE Matt Meyer D|FL Byron Donalds* R|GA Keisha Lance Bottoms* D|HI Josh Green D|ID Brad Little R|IL JB Pritzker D|IN Mike Braun R|IA Rob Sand* D|KS Cindy Holscher* D|KY Andy Beshear D|LA Jeff Landry R|ME Hannah Pingree* D|MD Wes Moore D|MA Maura Healey D|MI Jocelyn Benson* D|MN Amy Klobuchar* D|MS Tate Reeves R|MO Mike Kehoe R|MT Greg Gianforte R|NE Jim Pillen R|NV Aaron Ford* D|NH Kelly Ayotte R|NJ Mikie Sherrill D|NM Deb Haaland* D|NY Kathy Hochul D|NC Josh Stein D|ND Kelly Armstrong R|OH Amy Acton* D|OK Mike Mazzei* R|OR Tina Kotek D|PA Josh Shapiro D|RI Helena Foulkes* D|SC Alan Wilson* R|SD Larry Rhoden R|TN Marsha Blackburn* R|TX Gina Hinojosa* D|UT Spencer Cox R|VT Phil Scott R|VA Abigail Spanberger D|WA Bob Ferguson D|WV Patrick Morrisey R|WI David Crowley* D|WY Eric Barlow* R'
const governors = new Map(GOVERNORS.split('|').map((g) => [g.slice(0, 2), { name: g.slice(3, -2).replace('*', ''), party: g.slice(-1), note: g.includes('*') ? 'Elected in November 2026. The new term starts in January 2027 in most states.' : '', source_urls: GOV.map((s) => s.url) }]))

const NOTES: Record<string, string> = {
  'TN:Marsha Blackburn': 'Elected governor. Blackburn will pick someone to finish this Senate term.',
  'MN:Amy Klobuchar': 'Elected governor. Klobuchar picked U.S. Rep. Kelly Morrison to fill this seat until a special election on November 2, 2027.',
  'MN:Kelly Morrison': 'Picked to fill a U.S. Senate seat, so this House seat will change too.',
}
interface Member { name: string; party: string; since: number; id?: string; fec?: string | null; gt?: number; site?: string; phone?: string; n?: number; missed?: number; along?: number; splits?: number; votes?: string; from_house?: boolean; ethics?: Official['findings'] }
interface Congress { seats: Record<string, Member>; senators: Record<string, Member[]> }
interface Zips { zip: number[]; lat: number[]; lng: number[]; cd: number[]; co: number[]; ci: number[]; districts: string[]; counties: string[]; cities: string[] }

const official = (id: string, m: Member, office: string, area: string, code: string, chamber: Official['chamber']): Official => ({
  id, name: m.name, party: m.party, office, area, since: m.since, note: NOTES[`${code}:${m.name}`] ?? (m.since === 2027 ? `New to this office. The term starts January 3, 2027.${m.from_house ? ' These votes are from the U.S. House.' : ''}` : ''),
  bioguide: m.id ?? null, fec: m.fec ?? null, govtrack: m.gt ?? null, site: m.site ?? null, phone: m.phone ?? null, counted: m.n ?? null, missed: m.missed ?? null, along: m.along ?? null, splits: m.splits ?? null,
  chamber: m.from_house ? 'house' : chamber, votes: m.votes ?? '', findings: m.ethics ?? [],
})
const loadCongress = async () => (await import('./congress.json', { with: { type: 'json' } })).default as unknown as Congress
const loadZips = async () => {
  const z = (await import('./zips.json', { with: { type: 'json' } })).default as unknown as Zips
  let sum = 0
  return { ...z, index: new Map(z.zip.map((d, i) => [(sum += d), i])) }
}
let zips: ReturnType<typeof loadZips> | undefined
export const zipTable = () => (zips ??= loadZips())

const house = (c: Congress, d: string): Official[] => {
  const [state, n] = d.split('-')
  const m = c.seats[d]
  if (!m) return []
  return [{ ...official(`house-${d.toLowerCase()}`, m, 'U.S. House', state === 'DC' ? 'District of Columbia, delegate' : n === '0' ? `${stateName(state)}, whole state` : `${stateName(state)}, District ${n}`, state, 'house'), ...(state === 'DC' ? { note: 'D.C.’s delegate can speak and work on bills, but can’t vote on the final version of a bill.' } : {}) }]
}
/** Finds one member by the id in a link, such as house-il-5 or senate-il-1. */
export async function findOfficial(id: string): Promise<Official | undefined> {
  const c = await loadCongress()
  const [chamber, state, n] = id.toUpperCase().split('-')
  if (chamber === 'HOUSE') return house(c, `${state}-${n}`)[0]
  const m = c.senators[state]?.[Number(n) - 1]
  return m && official(id, m, 'U.S. Senate', stateName(state), state, 'senate')
}
/** House members who are running for another office: [state, city or '', district, race]. */
const RUNNING = [['IL', 'Chicago', 'IL-5', 'Mayor of Chicago'], ['KY', '', 'KY-1', 'Governor of Kentucky']]

export async function loadLocal(zip: string, today = toDay(new Date())): Promise<LocalInfo> {
  const [z, c] = await Promise.all([zipTable(), loadCongress()])
  const { code } = stateForZip(zip)
  const i = z.index.get(Number(zip))
  // In places with one House seat, every ZIP code has it, even one that is only mailboxes.
  const districts = i === undefined ? (c.seats[`${code}-0`] ? [`${code}-0`] : []) : z.districts[z.cd[i]].split(' ').filter(Boolean)
  const city = i === undefined ? '' : z.cities[z.ci[i]]
  return {
    zip, city, county: '', fips: i === undefined ? '' : z.counties[z.co[i]], point: i === undefined ? null : [z.lat[i] / 100, -z.lng[i] / 100], districts,
    governor: governors.get(code) ?? null,
    officials: [...(c.senators[code] ?? []).map((m, k) => official(`senate-${code.toLowerCase()}-${k + 1}`, m, 'U.S. Senate', stateName(code), code, 'senate')), ...districts.flatMap((d) => house(c, d))],
    running: RUNNING.filter(([s, town, d]) => s === code && (!town || town === city) && !districts.includes(d)).map(([, , d, race]) => ({ official: house(c, d)[0], race })),
    races: racesFor(code, city, today),
  }
}
