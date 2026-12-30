import type { Point } from './geo'

/** Exact polling places come from Google's Civic Information API. It needs a free key, and it only answers close to an election. */
const KEY: string | undefined = import.meta.env.VITE_GOOGLE_CIVIC_KEY
export const canLookUp = !!KEY

export interface Place { kind: string; name: string; address: string; hours: string; point: Point | null }
interface CivicSite { address?: { locationName?: string; line1?: string; city?: string; state?: string; zip?: string }; pollingHours?: string; latitude?: number; longitude?: number }
export interface CivicReply { pollingLocations?: CivicSite[]; earlyVoteSites?: CivicSite[]; dropOffLocations?: CivicSite[] }

export function readCivic(reply: CivicReply): Place[] {
  const read = (kind: string, list: CivicSite[] = []) => list.map((s) => ({
    kind, name: s.address?.locationName || 'Voting place', address: [s.address?.line1, s.address?.city, s.address?.state, s.address?.zip].filter(Boolean).join(', '), hours: s.pollingHours ?? '',
    point: s.latitude && s.longitude ? [s.latitude, s.longitude] as Point : null,
  }))
  return [...read('Election Day', reply.pollingLocations), ...read('Early voting', reply.earlyVoteSites), ...read('Ballot drop box', reply.dropOffLocations)]
}
/** Sends the address to Google and nowhere else. The page asks first and says so. */
export async function lookUpPlaces(address: string): Promise<Place[]> {
  const res = await fetch(`https://civicinfo.googleapis.com/civicinfo/v2/voterinfo?${new URLSearchParams({ address, key: KEY! })}`)
  if (res.status === 400 || res.status === 404) return []
  if (!res.ok) throw new Error(`Civic lookup failed: ${res.status}`)
  return readCivic(await res.json())
}
