/** Prints supabase/seed.sql from the data that ships with the app, so both always match. Run: npm run seed */
import { CANDIDATES } from '../src/data/us/candidates'
import { CHICAGO, OFFICES } from '../src/data/us/elections'
import { chicagoBallot } from '../src/data/us/repository'

/** Columns that hold jsonb. Other lists are text[]. */
const JSON_COLUMNS = ['polling_places', 'date_notes', 'daily_life', 'experience', 'record', 'funding', 'calculator', 'voices', 'groups']
const literal = (v: unknown, column: string): string => {
  if (v === null || v === undefined) return 'null'
  if (typeof v === 'number' || typeof v === 'boolean') return String(v)
  if (typeof v === 'string') return `'${v.replaceAll("'", "''")}'`
  if (JSON_COLUMNS.includes(column)) return `'${JSON.stringify(v).replaceAll("'", "''")}'::jsonb`
  return `array[${(v as string[]).map((x) => literal(x, '')).join(', ')}]::text[]`
}
const insert = (table: string, rows: object[]) => {
  if (!rows.length) return ''
  const columns = Object.keys(rows[0])
  return `insert into ${table} (${columns.map((c) => `"${c}"`).join(', ')}) values\n${rows.map((r) => `  (${columns.map((c) => literal((r as Record<string, unknown>)[c], c)).join(', ')})`).join(',\n')};\n`
}
const b = chicagoBallot('60601', null)
const zips = Array.from({ length: 100 }, (_, i) => `606${String(i).padStart(2, '0')}`)
console.log(['-- Chicago, February 23, 2027. Made by scripts/make-seed.ts; do not edit by hand.\n',
  insert('sources', b.sources), insert('jurisdictions', zips.map((zip) => ({ ...CHICAGO, zip }))), insert('elections', [{ ...b.election!, zips }]),
  insert('offices', OFFICES.map((o) => ({ ...o, zips }))), insert('candidates', CANDIDATES), insert('issues', b.issues),
  insert('candidate_positions', b.positions), insert('key_votes', b.key_votes), insert('ballot_measures', b.measures), insert('group_ratings', b.ratings),
  insert('guide_steps', b.guide.map((g) => ({ ...g, city: CHICAGO.city }))), insert('glossary', b.glossary), insert('group_facts', b.group_facts.map((g) => ({ ...g, city: CHICAGO.city })))].filter(Boolean).join('\n'))
