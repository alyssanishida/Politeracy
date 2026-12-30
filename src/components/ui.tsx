import { cloneElement, useId, useState, type ButtonHTMLAttributes, type ReactElement, type ReactNode } from 'react'
import { APP } from '../lib/format'

const TONES = {
  blue: 'border-transparent bg-blue text-void',
  ink: 'border-transparent bg-ink text-void',
  white: 'border-edge bg-panel text-ink',
  red: 'border-transparent bg-red text-void',
}
type Tone = keyof typeof TONES

const BUTTON =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-pill border px-6 py-2 text-center font-medium leading-tight transition hover:brightness-125 active:scale-[.98] disabled:border-transparent disabled:bg-hover disabled:text-dim disabled:brightness-100'

export function Button({ tone = 'blue', className = '', ...rest }: { tone?: Tone } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className={`${BUTTON} ${TONES[tone]} ${className}`} {...rest} />
}

export function LinkButton({ to, tone = 'blue', className = '', children }: { to: string; tone?: Tone; className?: string; children: ReactNode }) {
  return <a href={`#${to}`} className={`${BUTTON} ${TONES[tone]} ${className}`}>{children}</a>
}

export function TextLink({ to, children }: { to: string; children: ReactNode }) {
  return <a href={`#${to}`} className="inline-block py-1 font-medium text-blue underline decoration-1 underline-offset-4 hover:decoration-2">{children}</a>
}
/** A link to another site, opened in a new tab. */
export function OutLink({ url, children, button = false }: { url: string; children: ReactNode; button?: boolean }) {
  return <a href={url} target="_blank" rel="noreferrer" className={button ? `${BUTTON} ${TONES.blue}` : 'inline-block py-1 font-medium text-blue underline decoration-1 underline-offset-4 hover:decoration-2'}>{children}</a>
}

export function Card({ children, className = '', as: Tag = 'div' }: { children: ReactNode; className?: string; as?: 'div' | 'section' | 'article' | 'li' }) {
  return <Tag className={`rounded-box border border-line bg-panel shadow-lift ${className}`}>{children}</Tag>
}

export function Tag({ children, tone = 'white' }: { children: ReactNode; tone?: Tone }) {
  return <span className={`inline-block rounded-pill border px-3 py-0.5 font-mono text-sm ${TONES[tone]}`}>{children}</span>
}

export function PageTitle({ children, intro, sticker }: { children: ReactNode; intro?: ReactNode; sticker?: ReactElement<{ className?: string }> }) {
  if (APP) return (
    <header>
      <div className="flex items-start justify-between gap-3"><h1 tabIndex={-1} className="display pt-1 text-[2.9rem]">{children}</h1>{sticker && cloneElement(sticker, { className: 'h-18 w-18 shrink-0 rotate-6' })}</div>
      {intro && <div className="mt-3 text-base text-dim">{intro}</div>}
    </header>
  )
  return (
    <header className={`relative pb-2 ${sticker ? 'sm:min-h-44 sm:pr-52' : ''}`}>
      <h1 tabIndex={-1} className="display text-[clamp(2.6rem,8vw,5.6rem)]">{children}</h1>
      <div className="mt-5 flex items-center justify-between gap-4">
        {intro && <div className="max-w-2xl text-lg text-dim">{intro}</div>}
        {sticker && cloneElement(sticker, { className: 'h-24 w-24 rotate-6 sm:absolute sm:top-0 sm:right-0 sm:h-40 sm:w-40' })}
      </div>
    </header>
  )
}

export function Notice({ title, tone = 'white', children }: { title: string; tone?: 'white' | 'red'; children: ReactNode }) {
  return (
    <aside className={`rounded-box border p-5 ${tone === 'red' ? TONES.red : 'border-line bg-raised'}`} aria-label={title}>
      <p className="font-semibold">{title}</p>
      <div className={`mt-1 text-base ${tone === 'red' ? '' : 'text-dim'}`}>{children}</div>
    </aside>
  )
}

export function Toggle({ checked, onChange, children }: { checked: boolean; onChange: (next: boolean) => void; children: ReactNode }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex min-h-12 w-full items-center gap-4 text-left">
      <span aria-hidden className={`relative h-9 w-16 shrink-0 rounded-pill border border-edge ${checked ? 'bg-blue' : 'bg-hover'}`}>
        <span className={`absolute top-1 h-6.5 w-6.5 rounded-pill transition-[left] ${checked ? 'left-8 bg-void' : 'left-1 bg-ink'}`} />
      </span>
      <span className="font-medium">{children}</span>
    </button>
  )
}

export function Slider({ label, value, onChange, low, high }: { label: string; value: number | null; onChange: (v: number) => void; low: string; high: string }) {
  const id = useId()
  const commit = (raw: string) => onChange(Number(raw))
  return (
    <div>
      <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:gap-4">
        <input
          id={id}
          type="range"
          min={1}
          max={10}
          step={1}
          aria-label={label}
          aria-valuetext={value === null ? 'Not answered yet' : `${value} out of 10`}
          className={`slider ${value === null ? 'unset' : ''}`}
          value={value ?? 5}
          onChange={(e) => commit(e.target.value)}
          // A click on the resting thumb does not fire a change event, so record it here.
          onPointerUp={(e) => value === null && commit(e.currentTarget.value)}
          onKeyDown={(e) => {
            if (value === null && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); commit(e.currentTarget.value) }
          }}
        />
        <output htmlFor={id} className="numeral h-12 w-20 shrink-0 self-center text-center text-6xl sm:h-auto sm:text-right">{value ?? '–'}</output>
      </div>
      <div className="flex justify-between sm:mr-24 gap-4 font-mono text-sm">
        <span>1 = {low}</span>
        <span className="text-right">10 = {high}</span>
      </div>
    </div>
  )
}

export interface Mark { label: string; value: number; you?: boolean }

/** A labeled 1-10 scale. Every candidate uses the same white marker, so color never hints at a side. */
export function SpectrumBar({ marks, low = 'Strongly disagree', high = 'Strongly agree' }: { marks: Mark[]; low?: string; high?: string }) {
  const text = marks.map((m) => `${m.label}: ${m.value} out of 10`).join('. ')
  return (
    <div role="img" aria-label={`Scale from 1, ${low}, to 10, ${high}. ${text}.`}>
      <div className="px-5">
        <div className="relative h-14">
          <div className="absolute inset-x-0 top-1/2 h-px bg-edge" />
          {Array.from({ length: 10 }, (_, i) => <span key={i} className="absolute top-1/2 h-2.5 w-px -translate-x-1/2 -translate-y-1/2 bg-edge" style={{ left: `${(i / 9) * 100}%` }} />)}
          {marks.map((m) => (
            // Markers with the same number sit side by side so both stay readable.
            <span key={m.label} className={`absolute top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-pill border-2 text-base font-semibold tabular-nums ${m.you ? 'z-10 border-ink bg-void text-ink' : 'border-ink bg-ink text-void shadow-[0_0_24px_#ffffff59]'}`}
              style={{ left: `${((m.value - 1) / 9) * 100}%`, marginLeft: marks.some((o) => o !== m && Math.abs(o.value - m.value) < 1) ? (m.you ? 18 : -18) : 0 }}>
              {m.value}
            </span>
          ))}
        </div>
      </div>
      <div className="flex justify-between gap-4 font-mono text-sm text-dim"><span>{low}</span><span className="text-right">{high}</span></div>
    </div>
  )
}

/** Moving date banner. It can be paused, and it holds still for people who prefer less motion. */
export function Marquee({ items }: { items: string[] }) {
  const [paused, setPaused] = useState(false)
  const run = (copy: number) => Array.from({ length: 2 }, (_, r) => items.map((t) => <span key={`${copy}${r}${t}`} className="flex items-center gap-8 pr-8"><i className="foil h-2 w-2 rounded-pill" />{t}</span>))
  return (
    <div className="flex items-stretch border-b border-line bg-panel">
      <div className="min-w-0 flex-1 overflow-hidden py-3 [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]">
        <p className="sr-only">{items.join('. ')}</p>
        <div aria-hidden className="flex w-max animate-marquee whitespace-nowrap font-mono text-sm" style={{ animationPlayState: paused ? 'paused' : 'running' }}>
          <div className="flex">{run(0)}</div><div className="flex">{run(1)}</div>
        </div>
      </div>
      <button type="button" onClick={() => setPaused(!paused)} className="min-w-20 border-l border-line px-3 font-mono text-sm -outline-offset-4 hover:bg-hover">{paused ? 'Play' : 'Pause'}<span className="sr-only"> moving dates</span></button>
    </div>
  )
}
