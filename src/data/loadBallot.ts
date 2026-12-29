import type { SupabaseClient } from '@supabase/supabase-js'
import { stateBallot, wardView } from './place.ts'
import type { BallotData, Jurisdiction } from './types.ts'

/** Loads one ZIP code's full ballot, or null when the database has none. Used by the web app and by the `ask` function. */
export async function loadBallot(db: SupabaseClient, zip: string, ward: string | null): Promise<BallotData | null> {
  const read = async <T>(query: PromiseLike<{ data: T | null; error: { message: string } | null }>) => {
    const { data, error } = await query
    if (error) throw new Error(error.message)
    return data as T
  }
  const place: Jurisdiction | null = await read(db.from('jurisdictions').select().eq('zip', zip).maybeSingle())
  if (!place) return null
  const [elections, offices, issues, guide, glossary, group_facts] = await Promise.all([
    read(db.from('elections').select().contains('zips', [zip]).order('election_day', { ascending: false }).limit(1)),
    read(db.from('offices').select().contains('zips', [zip]).order('ballot_order')),
    read(db.from('issues').select().order('sort_order')),
    read(db.from('guide_steps').select().eq('city', place.city).order('sort_order')),
    read(db.from('glossary').select().order('term')),
    read(db.from('group_facts').select().eq('city', place.city)),
  ])
  if (!elections.length) return null
  const [everyone, measures] = await Promise.all([
    read(db.from('candidates').select().in('office_id', offices.map((o) => o.id)).order('ballot_order')),
    read(db.from('ballot_measures').select().in('election_id', elections.map((e) => e.id)).order('ballot_order')),
  ])
  const seen = wardView(offices, everyone, ward)
  const ids = seen.candidates.map((c) => c.id)
  const [positions, key_votes, ratings, sources] = await Promise.all([
    read(db.from('candidate_positions').select().in('candidate_id', ids)),
    read(db.from('key_votes').select().in('candidate_id', ids).order('voted_on', { ascending: false })),
    read(db.from('group_ratings').select().in('candidate_id', ids).order('id')),
    read(db.from('sources').select()),
  ])
  const base = stateBallot(zip)
  return { ...base, place, ward, election: elections[0], ...seen, issues, measures, positions, key_votes, ratings, guide, glossary, group_facts, sources: [...base.sources, ...sources] }
}
