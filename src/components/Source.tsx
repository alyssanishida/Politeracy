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
