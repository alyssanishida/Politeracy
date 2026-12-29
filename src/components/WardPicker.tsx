import { useId, useState } from 'react'
import { useAppData, useBallot } from '../data/AppData'
import { OutLink } from './ui'

/** A ZIP code can cover several wards, so the person tells us theirs. */
export function WardPicker() {
  const id = useId()
  const { pickWard } = useAppData()
  const { ward, place, election } = useBallot()
  const [failed, setFailed] = useState(false)
  return (
    <div className="p-4">
      <label htmlFor={id} className="font-semibold">Your ward</label>
      <select id={id} value={ward ?? ''} onChange={(e) => { setFailed(false); pickWard(e.target.value || null).catch(() => setFailed(true)) }} className="mt-2 min-h-12 w-full rounded-pill border bg-panel px-5 text-lg">
        <option value="">Choose a ward</option>
        {Array.from({ length: place.wards }, (_, i) => <option key={i} value={i + 1}>Ward {i + 1}</option>)}
      </select>
      <p role="alert" className="mt-2 text-red empty:hidden">{failed && 'We could not load that ward. Please try again.'}</p>
      <p className="mt-2 text-base text-dim">Not sure? <OutLink url={election.lookup_url}>Look it up with your address</OutLink></p>
    </div>
  )
}
