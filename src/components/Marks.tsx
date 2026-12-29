import { useAppData } from '../data/AppData'

/** A private note of what someone plans to choose. It is not a vote. */
export function Marks({ id, legend, options }: { id: string; legend: string; options: [string, string][] }) {
  const { user, update } = useAppData()
  const value = user.ballot[id]
  return (
    <fieldset className="border border-line rounded-box p-4">
      <legend className="px-2 font-semibold">{legend}</legend>
      <div className="grid gap-3 sm:grid-cols-3">
        {[...options, ['undecided', 'Not decided yet'] as [string, string]].map(([key, label]) => (
          <label key={key} className="flex min-h-12 items-center gap-3 border border-line rounded-box px-3 font-medium has-checked:bg-ink has-checked:text-void has-focus-visible:outline-4 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue">
            <input type="radio" className="sr-only" name={id} checked={value === key} onChange={() => update({ ballot: { ...user.ballot, [id]: key } })} />
            <span aria-hidden className={`h-5 w-8 shrink-0 rounded-[50%] border ${value === key ? 'border-void bg-panel' : 'border-edge bg-panel'}`} />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
