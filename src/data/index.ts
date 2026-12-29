import { bundledRepository } from './us/repository'
import type { Repository } from './repository'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

/** Uses Supabase when both keys are set (see .env.example). Otherwise uses the data that ships with the app. */
export const repository: Repository = url && key ? (await import('./supabaseRepository')).supabaseRepository(url, key) : bundledRepository

/** What the first page says the app covers. Counted from the data, so it cannot drift. */
export { COVERAGE } from './us/repository'
