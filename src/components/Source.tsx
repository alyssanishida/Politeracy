import type { Source } from '../data/types'
import { useAppData } from '../data/AppData'

const LINK = 'inline-flex min-h-11 items-center gap-2 text-left font-mono text-sm text-blue underline decoration-1 underline-offset-4 hover:decoration-2'

/** A link to the source for a claim. The full title is always there for screen readers. */
export function SourceLink({ url, short = false }: { url: string; short?: boolean }) {
  const { source } = useAppData()
  const s = source(url)
  if (!s) return <span className="font-mono text-sm text-red">Source missing</span>
  const full = `Source: ${s.title}, ${s.publisher}`
  return <a className={LINK} href={s.url} target="_blank" rel="noreferrer">{short ? <><span aria-hidden>Source</span><span className="sr-only">{full}</span></> : full}</a>
}

/** Every place that reports the same thing. It counts publishers, not links, so one publisher never counts twice. */
export function Sources({ urls, label }: { urls: string[]; /** Use this for opinions, where sources do not all say the same thing. */ label?: string }) {
  const { source } = useAppData()
  const found = [...new Set(urls)].map(source).filter((s): s is Source => !!s)
  if (!found.length) return <span className="font-mono text-sm text-red">Source missing</span>
  const publishers = new Set(found.map((s) => s.publisher)).size
  return (
    <p className="font-mono text-sm text-dim">
      <b className="font-medium text-ink">{label ?? (publishers === 1 ? 'Source' : `${publishers} sources agree`)}:</b>{' '}
      {found.map((s, i) => <span key={s.url}><a className="inline-block py-1 text-blue underline decoration-1 underline-offset-4 hover:decoration-2" href={s.url} target="_blank" rel="noreferrer">{s.publisher}<span className="sr-only">: {s.title}</span></a>{i < found.length - 1 && ', '}</span>)}
    </p>
  )
}
