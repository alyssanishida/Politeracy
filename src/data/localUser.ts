import { EMPTY_USER, type UserData } from './types'

const KEY = 'politeracy:v1'

/** Saves to this browser only. Falls back to memory when storage is blocked. */
let memory: UserData = EMPTY_USER
export const localUser = {
  async load(): Promise<UserData> {
    try {
      const saved: UserData = { ...EMPTY_USER, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
      // 55501 was the made-up city in early versions. Its quiz, marks, and steps fit no real ballot.
      return saved.zip === '55501' ? { ...EMPTY_USER, impact: saved.impact && { ...saved.impact, income: '' } } : saved
    } catch { return memory }
  },
  async save(data: UserData) {
    memory = data
    try { localStorage.setItem(KEY, JSON.stringify(data)) } catch { /* memory copy still works */ }
  },
  async clear() {
    memory = EMPTY_USER
    try { localStorage.removeItem(KEY) } catch { /* nothing stored */ }
  },
}
