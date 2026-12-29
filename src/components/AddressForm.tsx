import { useState } from 'react'
import { useAppData } from '../data/AppData'
import { LookupError } from '../data/place'
import { Button } from './ui'

export function AddressForm({ onFound }: { onFound: () => void }) {
  const { locate } = useAppData()
  const [address, setAddress] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!/\d/.test(address) || address.trim().length < 5) {
      setError('Enter a 5-digit ZIP code or a street address with a number.')
      return
    }
    setError('')
    setBusy(true)
    try { await locate(address); onFound() } catch (e) { setError(e instanceof LookupError ? e.message : 'We could not look that up. Please try again.') } finally { setBusy(false) }
  }
  return (
    <form onSubmit={submit} noValidate className="max-w-xl border border-line rounded-box bg-panel p-4 text-ink sm:p-5">
      <label htmlFor="address" className="text-xl font-semibold">Your address or ZIP code</label>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row">
        <input id="address" value={address} onChange={(e) => setAddress(e.target.value)} autoComplete="street-address" placeholder="Try 60601"
          aria-invalid={!!error} aria-describedby="address-help address-error"
          className="min-h-14 w-full border border-line rounded-box bg-panel px-4 text-lg placeholder:text-dim" />
        <Button type="submit" disabled={busy} className="shrink-0 text-lg">{busy ? 'Looking…' : 'Find my ballot'}</Button>
      </div>
      <p id="address-error" role="alert" className="mt-2 font-medium text-red empty:hidden">{error}</p>
      <p id="address-help" className="mt-3 text-base">Any U.S. ZIP code works. Chicago has a full ballot. We never save your street address.</p>
    </form>
  )
}
