import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { repository } from './index'
import { EMPTY_USER, type BallotData, type FullBallot, type ImpactProfile, type Source, type UserData } from './types'

interface AppData {
  ballot: BallotData | null
  user: UserData
  ready: boolean
  /** Set when the last save failed, so the person knows their change is only on screen. */
  saveError: string
  locate: (addressOrZip: string) => Promise<void>
  pickWard: (ward: string | null) => Promise<void>
  /** Optional details for "How could this affect me?". Kept in memory unless the person opts in to saving. */
  impact: ImpactProfile | null
  setImpact: (profile: ImpactProfile | null, save: boolean) => void
  update: (change: Partial<UserData>) => void
  erase: () => Promise<void>
  source: (url: string) => Source | undefined
}
const Context = createContext<AppData | null>(null)

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [ballot, setBallot] = useState<BallotData | null>(null)
  const [user, setUser] = useState<UserData>(EMPTY_USER)
  const [ready, setReady] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [unsavedImpact, setUnsavedImpact] = useState<ImpactProfile | null>(null)
  const current = useRef(user)
  // Saves run one after another so a slow early save can never overwrite a later one.
  const queue = useRef<Promise<void>>(Promise.resolve())

  const load = useCallback(async () => {
    const saved = await repository.loadUser()
    current.current = saved
    setUser(saved)
    if (saved.zip) setBallot(await repository.findBallot(saved.zip, saved.ward))
  }, [])

  useEffect(() => {
    const start = () => load().catch(() => setSaveError('We could not load your saved data. Try reloading the page.')).finally(() => setReady(true))
    start()
    return repository.auth?.onChange(start)
  }, [load])

  const update = useCallback((change: Partial<UserData>) => {
    const next = { ...current.current, ...change }
    current.current = next
    setUser(next)
    queue.current = queue.current.then(() => repository.saveUser(next)).then(() => setSaveError(''), () => setSaveError('Your last change was not saved. Check your connection and try again.'))
  }, [])

  const locate = useCallback(async (addressOrZip: string) => {
    const found = await repository.findBallot(addressOrZip, null)
    setBallot(found)
    // Only the matched ZIP is kept, never the address that was typed.
    const same = found.place.zip === current.current.zip
    if (same && current.current.ward) setBallot(await repository.findBallot(addressOrZip, current.current.ward))
    else update({ zip: found.place.zip, ward: null })
  }, [update])

  const pickWard = useCallback(async (ward: string | null) => {
    if (!current.current.zip) return
    const found = await repository.findBallot(current.current.zip, ward)
    setBallot(found)
    // A note about the old ward's race no longer fits.
    const byWard = new Set(found.offices.filter((o) => o.by_ward).map((o) => o.id))
    update({ ward, ballot: Object.fromEntries(Object.entries(current.current.ballot).filter(([id]) => !byWard.has(id))) })
  }, [update])

  const setImpact = useCallback((profile: ImpactProfile | null, save: boolean) => {
    setUnsavedImpact(save ? null : profile)
    const saved = save ? profile : null
    if (saved || current.current.impact) update({ impact: saved })
  }, [update])

  const erase = useCallback(async () => {
    await queue.current
    await repository.deleteUser()
    current.current = EMPTY_USER
    setUser(EMPTY_USER)
    setBallot(null)
    setUnsavedImpact(null)
    setSaveError('')
  }, [])

  const sources = useMemo(() => new Map(ballot?.sources.map((s) => [s.url, s])), [ballot])
  const value = useMemo<AppData>(() => ({ ballot, user, ready, saveError, impact: user.impact ?? unsavedImpact, setImpact, locate, pickWard, update, erase, source: (url) => sources.get(url) }), [ballot, user, ready, saveError, unsavedImpact, setImpact, locate, pickWard, update, erase, sources])
  return <Context.Provider value={value}>{children}</Context.Provider>
}

export function useAppData() {
  const value = useContext(Context)
  if (!value) throw new Error('useAppData needs AppDataProvider')
  return value
}
/** For screens that show once a location is set, even if we only have the state's rules. */
export function usePlace() {
  const { ballot } = useAppData()
  if (!ballot) throw new Error('usePlace needs a location')
  return ballot
}
/** For screens that need a full ballot. */
export function useBallot() {
  const ballot = usePlace()
  if (!ballot.election) throw new Error('useBallot needs a full ballot')
  return ballot as FullBallot
}
