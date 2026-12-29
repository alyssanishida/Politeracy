import { useId, useRef, useState, type ReactNode } from 'react'

/** Tabs inside a page. Arrow keys, Home, and End move between them. */
export function Tabs({ label, tabs }: { label: string; tabs: { name: string; body: ReactNode }[] }) {
  const id = useId()
  const [active, setActive] = useState(0)
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const onKeyDown = (e: React.KeyboardEvent) => {
    const last = tabs.length - 1
    const to = { ArrowRight: active === last ? 0 : active + 1, ArrowLeft: active === 0 ? last : active - 1, Home: 0, End: last }[e.key]
    if (to === undefined) return
    e.preventDefault()
    setActive(to)
    buttons.current[to]?.focus()
  }
  return (
    <div>
      <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className="grid grid-cols-2 gap-1 rounded-[26px] border border-line bg-panel p-1 sm:inline-flex sm:flex-wrap">
        {tabs.map((t, i) => (
          <button key={t.name} ref={(el) => { buttons.current[i] = el }} type="button" role="tab" id={`${id}-tab-${i}`} aria-selected={i === active} aria-controls={`${id}-panel`} tabIndex={i === active ? 0 : -1} onClick={() => setActive(i)}
            className={`min-h-12 rounded-pill px-6 py-2 font-medium leading-tight transition-colors ${tabs.length % 2 ? 'max-sm:last:col-span-2' : ''} ${i === active ? 'bg-ink text-void' : 'text-dim hover:bg-hover hover:text-ink'}`}>
            {t.name}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${active}`} tabIndex={0} key={active} className="enter space-y-8 pt-8">{tabs[active].body}</div>
    </div>
  )
}
