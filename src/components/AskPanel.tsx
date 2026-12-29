import { useEffect, useRef, useState, type FormEvent } from 'react'
import { repository } from '../data'
import { useAppData } from '../data/AppData'
import { MAX_QUESTION, answer, type Answer, type Turn } from '../lib/assistant'
import { pageAi } from '../lib/pageAi'
import { SourceLink } from './Source'
import { Button, TextLink } from './ui'

type Entry = { id: number; question: string; reply?: Answer; error?: string }

const LABEL = {
  ai: 'Written by AI from the facts in this app. It can make mistakes, so check the source.',
  app: 'Taken word for word from this app. The AI is not connected here.',
  rule: 'PoLiteracy never gives voting advice.',
}
const STARTERS = ['What does an alderperson do?', 'Explain Question 2 simply.', 'When do I need to register?', 'What is a runoff?']
const STATE_STARTERS = ['Do I need ID to vote?', 'When do I need to register?', 'Can I vote by mail?', 'What is a provisional ballot?']

function errorText(e: unknown) {
  const code = (e as { code?: string } | null)?.code
  if (code === 'rate_limited') return 'Too many questions right now. Please wait a minute and try again.'
  if (code === 'not_granted') return 'The AI was not given permission to answer. Ask again to allow it.'
  return 'Something went wrong and there is no answer. Please try again.'
}

export function AskPanel({ open, seed, onClose }: { open: boolean; seed: string; onClose: () => void }) {
  const { ballot } = useAppData()
  const dialog = useRef<HTMLDialogElement>(null)
  const end = useRef<HTMLDivElement>(null)
  const [text, setText] = useState('')
  const [entries, setEntries] = useState<Entry[]>([])
  const [busy, setBusy] = useState(false)

  useEffect(() => { void pageAi() }, [])
  useEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal()
    if (!open) dialog.current?.close()
    if (open && seed) setText(seed)
    // On a phone, focusing the box would cover the sample questions with the keyboard.
    if (open && (seed || matchMedia('(pointer: fine)').matches)) document.getElementById('ask-input')?.focus()
  }, [open, seed])
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }) }, [entries])

  async function send(question: string) {
    const q = question.trim()
    if (!q || busy || !ballot) return
    const id = Date.now()
    // The last few finished turns give follow-up questions their context.
    const history: Turn[] = entries.filter((e) => e.reply).slice(-4).flatMap((e) => [{ role: 'user', content: e.question }, { role: 'assistant', content: e.reply!.text }])
    setText('')
    setBusy(true)
    setEntries((all) => [...all, { id, question: q }])
    const finish = (part: Partial<Entry>) => setEntries((all) => all.map((e) => (e.id === id ? { ...e, ...part } : e)))
    try {
      // Finding out there is no AI can take a while, so stop waiting after a few seconds.
      const model = repository.ask ? null : await Promise.race([pageAi(), new Promise<null>((r) => setTimeout(r, 6000, null))])
      finish({ reply: await answer(q, history, ballot, { model, server: repository.ask }) })
    } catch (e) {
      finish({ error: errorText(e) })
    } finally {
      setBusy(false)
    }
  }

  return (
    <dialog ref={dialog} onClose={onClose} onClick={(e) => e.target === dialog.current && onClose()} aria-labelledby="ask-title"
      className="m-0 ml-auto h-dvh max-h-none w-full max-w-none border-line bg-raised text-ink backdrop:bg-black/70 backdrop:backdrop-blur-sm sm:w-[34rem] sm:border-l">
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between border-b border-line bg-raised p-4 text-ink">
          <h2 id="ask-title" className="text-2xl">Ask PoLiteracy</h2>
          <button type="button" onClick={onClose} className="min-h-12 border border-void px-4 font-semibold">Close</button>
        </header>
        <div className="flex-1 space-y-6 overflow-y-auto p-4" role="log" aria-live="polite">
          {!ballot ? <p className="text-lg">Tell us where you vote first, so answers match your ballot. <span onClick={onClose}><TextLink to="home">Enter your location</TextLink></span></p> : entries.length === 0 && (
            <div>
              <p className="text-lg">Ask about voting rules, an office, a question on the ballot, or a candidate. Answers use only the sources in this app. They never tell you how to vote.</p>
              <ul className="mt-4 space-y-3">
                {(ballot.election ? STARTERS : STATE_STARTERS).map((s) => <li key={s}><button type="button" onClick={() => send(s)} className="min-h-12 w-full border border-line rounded-box bg-panel px-4 py-2 text-left font-medium shadow-lift hover:bg-hover">{s}</button></li>)}
              </ul>
            </div>
          )}
          {entries.map((e) => (
            <article key={e.id} className="space-y-3">
              <p className="ml-8 border border-line rounded-box bg-ink p-3 font-medium text-void"><span className="sr-only">You asked: </span>{e.question}</p>
              {e.reply && (
                <div className="mr-4 border border-line rounded-box bg-panel p-4">
                  <p className="whitespace-pre-line text-lg">{e.reply.text}</p>
                  {e.reply.source_urls.length > 0 && <div className="mt-3 flex flex-col items-start">{e.reply.source_urls.map((u) => <SourceLink key={u} url={u} />)}</div>}
                  {e.reply.by === 'ai' && e.reply.source_urls.length === 0 && <p className="mt-3 font-medium">No source in this app backs this answer.</p>}
                  <p className="mt-3 border-t border-line pt-2 text-base">{LABEL[e.reply.by]}</p>
                </div>
              )}
              {e.error && <div className="mr-4 border border-line rounded-box bg-red p-4 text-void"><p>{e.error}</p><button type="button" disabled={busy} onClick={() => { setEntries((all) => all.filter((x) => x.id !== e.id)); void send(e.question) }} className="mt-2 min-h-11 border border-void px-4 font-medium">Try again</button></div>}
              {!e.reply && !e.error && <p className="font-mono font-medium">Checking the sources…</p>}
            </article>
          ))}
          <div ref={end} />
        </div>
        <form onSubmit={(e: FormEvent) => { e.preventDefault(); void send(text) }} className="border-t border-line bg-panel p-4">
          <label htmlFor="ask-input" className="font-semibold">Your question</label>
          <div className="mt-2 flex gap-3">
            <input id="ask-input" value={text} maxLength={MAX_QUESTION} disabled={!ballot} onChange={(e) => setText(e.target.value)} className="min-h-14 w-full border border-line rounded-box bg-panel px-3 text-lg disabled:bg-hover" />
            <Button type="submit" disabled={busy || !ballot || !text.trim()}>Ask</Button>
          </div>
          <p className="mt-2 text-base">Please don’t type private details. Your quiz answers and personal details are not sent.</p>
        </form>
      </div>
    </dialog>
  )
}
