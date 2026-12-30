import { createClient } from '@supabase/supabase-js'
import type { AssistantReply } from '../lib/assistant'
import { loadBallot } from './loadBallot'
import { localUser } from './localUser'
import { stateBallot, withLocal, zipFrom } from './place'
import type { Repository } from './repository'
import { EMPTY_USER, type UserData } from './types'

export function supabaseRepository(url: string, key: string): Repository {
  const db = createClient(url, key)
  const userId = async () => (await db.auth.getSession()).data.session?.user.id ?? null
  /** Turns a Supabase error into a thrown one, so a failed save is never silent. */
  const must = <T,>({ data, error }: { data: T; error: { message: string } | null }) => {
    if (error) throw new Error(error.message)
    return data
  }

  async function saveRemote(user_id: string, d: UserData) {
    must(await db.from('user_profiles').upsert({
      user_id, zip: d.zip, ward: d.ward, plan: d.plan, impact_opt_in: d.impact !== null,
      income: d.impact?.income || null, gender: d.impact?.gender || null, race: d.impact?.race || null, updated_at: new Date().toISOString(),
    }))
    const sync = async (table: string, column: string, rows: Record<string, unknown>[]) => {
      if (rows.length) must(await db.from(table).upsert(rows))
      let stale = db.from(table).delete().eq('user_id', user_id)
      if (rows.length) stale = stale.not(column, 'in', `(${rows.map((r) => `"${r[column]}"`).join(',')})`)
      must(await stale)
    }
    await sync('quiz_responses', 'issue_id', Object.entries(d.quiz).map(([issue_id, value]) => ({ user_id, issue_id, value, weight: d.weights[issue_id] ?? 1 })))
    await sync('user_saved_ballot', 'item_id', Object.entries(d.ballot).map(([item_id, choice]) => ({ user_id, item_id, choice })))
  }

  return {
    mode: 'live',
    async findBallot(input, ward) {
      // The street address never leaves the browser.
      const zip = zipFrom(input)
      return withLocal((await loadBallot(db, zip, ward)) ?? stateBallot(zip))
    },
    async loadUser() {
      const local = await localUser.load()
      const id = await userId()
      if (!id) return local
      const [profile, quiz, marks] = await Promise.all([
        db.from('user_profiles').select().maybeSingle().then(must), db.from('quiz_responses').select().then(must), db.from('user_saved_ballot').select().then(must),
      ])
      if (!profile) {
        // First sign-in: move this browser's notes to the account. Income, gender, and race stay behind,
        // because the person agreed to save those in this browser only.
        const moved = { ...local, impact: null }
        await saveRemote(id, moved)
        await localUser.clear()
        return moved
      }
      return {
        zip: profile.zip, ward: profile.ward,
        quiz: Object.fromEntries((quiz ?? []).map((q) => [q.issue_id, q.value])),
        weights: Object.fromEntries((quiz ?? []).map((q) => [q.issue_id, Number(q.weight)])),
        plan: profile.plan ?? EMPTY_USER.plan,
        ballot: Object.fromEntries((marks ?? []).map((m) => [m.item_id, m.choice])),
        impact: profile.impact_opt_in ? { income: profile.income ?? '', gender: profile.gender ?? '', race: profile.race ?? '' } : null,
      }
    },
    async saveUser(data) {
      const id = await userId()
      await (id ? saveRemote(id, data) : localUser.save(data))
    },
    async deleteUser() {
      const id = await userId()
      if (id) for (const table of ['quiz_responses', 'user_saved_ballot', 'user_profiles']) must(await db.from(table).delete().eq('user_id', id))
      await localUser.clear()
    },
    async ask(input) {
      const { data, error } = await db.functions.invoke<AssistantReply>('ask', { body: input })
      if (error) throw (error as { context?: Response }).context?.status === 429 ? { code: 'rate_limited' } : error
      return data!
    },
    auth: {
      email: async () => (await db.auth.getSession()).data.session?.user.email ?? null,
      async sendLink(email) {
        const { error } = await db.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin + window.location.pathname } })
        if (error) throw error
      },
      async signOut() { await db.auth.signOut() },
      onChange(callback) {
        const { data } = db.auth.onAuthStateChange((event) => {
          // Supabase asks that no other calls run inside this callback, so wait a tick.
          if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') setTimeout(callback, 0)
        })
        return () => data.subscription.unsubscribe()
      },
    },
  }
}
