import { Fragment, useId, useMemo, useRef, useState } from 'react'
import { useAppData } from '../data/AppData'
import type { GlossaryTerm } from '../data/types'
import { SourceLink } from './Source'
import { Button } from './ui'

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Shows text with election words underlined. Tapping one explains it. Each word is marked once per passage. */
export function Terms({ text }: { text: string }) {
  const { ballot } = useAppData()
  const [open, setOpen] = useState<GlossaryTerm | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const parts = useMemo(() => {
    const lookup = new Map((ballot?.glossary ?? []).flatMap((g) => [g.term, ...g.aliases].map((w) => [w.toLowerCase(), g] as const)))
    if (!lookup.size) return [text]
    // Longer phrases first, so "property tax" wins over a shorter word inside it.
    const pattern = new RegExp(`\\b(${[...lookup.keys()].sort((a, b) => b.length - a.length).map(escape).join('|')})\\b`, 'gi')
    const seen = new Set<string>()
    return text.split(pattern).map((piece) => {
      const g = lookup.get(piece.toLowerCase())
      if (!g || seen.has(g.term)) return piece
      seen.add(g.term)
      return { piece, g }
    })
  }, [ballot, text])
  return (
    <>
      {parts.map((p, i) => typeof p === 'string' ? <Fragment key={i}>{p}</Fragment> : (
        <button key={i} type="button" aria-haspopup="dialog" onClick={() => { setOpen(p.g); dialog.current?.showModal() }}
          className="border-b border-dotted border-blue font-medium hover:bg-ink hover:text-void">{p.piece}</button>
      ))}
      <dialog ref={dialog} aria-labelledby={titleId} className="m-auto w-[min(92vw,30rem)] border border-line rounded-box bg-panel p-6 text-left text-base font-normal text-ink shadow-lift backdrop:bg-black/70 backdrop:backdrop-blur-sm">
        <span id={titleId} role="heading" aria-level={2} className="block text-3xl font-semibold">{open?.term}</span>
        <span className="mt-3 block text-lg">{open?.meaning}</span>
        {open && <SourceLink url={open.source_url} />}
        <span className="mt-4 block"><Button onClick={() => dialog.current?.close()}>Got it</Button></span>
      </dialog>
    </>
  )
}
