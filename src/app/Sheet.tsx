import { useEffect, useId, useRef, type ReactNode } from 'react'

/** A panel that slides up from the bottom, like in any phone app. Close it with the button, the backdrop, Escape, or a swipe down. */
export function Sheet({ title, onClose, children, paper = false }: { title: string; onClose: () => void; children: ReactNode; paper?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const start = useRef<number | null>(null)
  const id = useId()
  useEffect(() => { if (!dialog.current?.open) dialog.current?.showModal() }, [])
  const move = (y: number) => { if (start.current !== null) dialog.current!.style.transform = `translateY(${Math.max(0, y - start.current)}px)` }
  const end = (y: number) => {
    if (start.current === null) return
    const far = y - start.current
    start.current = null
    dialog.current!.style.transform = ''
    if (far > 90) dialog.current!.close()
  }
  return (
    <dialog ref={dialog} aria-labelledby={id} onClose={(e) => { if (e.target === dialog.current) onClose() }} onClick={(e) => { if (e.target === dialog.current) dialog.current?.close() }}
      className={`sheet border border-line text-left text-ink shadow-lift backdrop:bg-black/70 ${paper ? 'paper' : 'bg-panel'}`}>
      <header className="shrink-0 touch-none border-b border-line px-5 pt-2.5 pb-3" onPointerDown={(e) => { if (!(e.target as HTMLElement).closest('button')) { start.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId) } }}
        onPointerMove={(e) => move(e.clientY)} onPointerUp={(e) => end(e.clientY)} onPointerCancel={() => end(0)}>
        <span aria-hidden className="mx-auto mb-2 block h-1.5 w-11 rounded-pill bg-edge" />
        <div className="flex items-start justify-between gap-3">
          <h2 id={id} className="pt-1.5 text-2xl">{title}</h2>
          <button type="button" aria-label="Close" onClick={() => dialog.current?.close()} className="-mr-1.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-pill bg-raised text-2xl leading-none">×</button>
        </div>
      </header>
      <div className="sheet-body min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 pt-4 text-base">{children}</div>
    </dialog>
  )
}
