import { useId, useState } from 'react'
import type { BallotMeasure, Calculator } from '../data/types'
import { readingGrade } from '../lib/reading'
import { SourceLink } from './Source'
import { Terms } from './Terms'

const dollars = (n: number, cents = false) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: cents ? 2 : 0, minimumFractionDigits: cents ? 2 : 0 })

const levelName = (grade: number) => (grade <= 12 ? `Grade ${grade} reading level` : grade <= 16 ? 'College reading level' : 'Harder than college level')

/** The plain summary next to the ballot's own wording, with an estimated school grade for each. */
export function Wording({ measure: m }: { measure: BallotMeasure }) {
  const [official, setOfficial] = useState(false)
  const text = official ? m.official_text : m.summary
  return (
    <div>
      <h3 className="text-2xl">What it actually asks</h3>
      <div role="group" aria-label="Choose the wording" className="mt-3 grid grid-cols-2 border border-line rounded-box sm:inline-grid">
        {[[false, 'Plain English', m.summary], [true, 'Ballot wording', m.official_text]].map(([key, label, t]) => (
          <button key={label as string} type="button" aria-pressed={official === key} onClick={() => setOfficial(key as boolean)}
            className={`min-h-14 px-4 py-2 text-left first:border-r first:border-line ${official === key ? 'bg-ink text-void' : 'bg-panel hover:bg-hover'}`}>
            <span className="block font-semibold">{label as string}</span>
            <span className="block text-base">{levelName(readingGrade(t as string))}</span>
          </button>
        ))}
      </div>
      <p className="mt-4 max-w-3xl text-lg" aria-live="polite"><Terms key={String(official)} text={text} /></p>
      <p className="mt-2 text-base">Reading levels are estimates based on word and sentence length. Your real ballot shows the ballot wording.</p>
    </div>
  )
}

function Dial({ label, value, set, min, max, step, show }: { label: string; value: number; set: (n: number) => void; min: number; max: number; step: number; show: string }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="flex flex-wrap justify-between gap-x-4 font-medium"><span>{label}</span><b className="text-xl">{show}</b></label>
      <input id={id} type="range" className="slider" min={min} max={max} step={step} value={value} aria-valuetext={show} onChange={(e) => set(Number(e.target.value))} />
    </div>
  )
}

export function yearlyAmount(c: Calculator, value: number, hours: number) {
  return c.kind === 'rate' ? value * c.rate : Math.max(0, c.target - value) * hours * 52
}

export function DoTheMath({ calculator: c, letter }: { calculator: Calculator; letter: string }) {
  const [value, setValue] = useState(c.start)
  const [hours, setHours] = useState(40)
  return (
    <section aria-label={`What Question ${letter} could mean for you in dollars`} className="grid border border-line rounded-box bg-raised md:grid-cols-2">
      <div className="space-y-3 p-4 sm:p-5">
        <h3 className="text-2xl">Do the math for yourself</h3>
        <Dial label={c.question} value={value} set={setValue} min={c.min} max={c.max} step={c.step} show={dollars(value, c.kind === 'wage')} />
        {c.kind === 'wage' && <Dial label={c.hours_question} value={hours} set={setHours} min={1} max={60} step={1} show={`${hours} hours`} />}
        <p className="text-base">{c.note}</p>
      </div>
      <div className="flex flex-col justify-center border-line bg-panel p-4 max-md:border-t sm:p-5 md:border-l">
        <output className="numeral text-6xl sm:text-7xl">{dollars(yearlyAmount(c, value, hours))}</output>
        <p className="mt-3 text-lg font-medium">{c.result}</p>
        <SourceLink url={c.source_url} />
        <p className="text-base">This is an estimate. What you enter here is not saved.</p>
      </div>
    </section>
  )
}
