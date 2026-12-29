import type { AskServer } from '../lib/assistant'
import type { BallotData, UserData } from './types'

/**
 * The only door between the app and its data. Screens never import data files or Supabase directly,
 * so a real civic-data API can replace either one by implementing this interface.
 */
export interface Repository {
  mode: 'bundled' | 'live'
  findBallot(addressOrZip: string, ward: string | null): Promise<BallotData>
  loadUser(): Promise<UserData>
  saveUser(data: UserData): Promise<void>
  deleteUser(): Promise<void>
  /** null when there is no assistant server. The app then uses the page's own AI or the app's text. */
  ask: AskServer | null
  /** null when accounts are not set up. */
  auth: null | {
    email(): Promise<string | null>
    sendLink(email: string): Promise<void>
    signOut(): Promise<void>
    onChange(callback: () => void): () => void
  }
}
