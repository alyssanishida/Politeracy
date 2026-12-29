import type { AskModel } from './assistant'

/**
 * When the demo is opened as a Claude artifact, the page can ask Claude on the viewer's own account.
 * Anywhere else `window.claude` is missing and this resolves to null.
 */
interface Sample { json(input: { role: 'user' | 'assistant'; content: string }[], options?: { cache?: boolean }): Promise<unknown> }
declare global {
  interface Window { claude?: { use?: (name: string) => Promise<unknown> } }
}

let ready: Promise<AskModel | null> | null = null
export function pageAi(): Promise<AskModel | null> {
  ready ??= (async () => {
    const sample = (await window.claude?.use?.('sample').catch(() => null)) as Sample | null | undefined
    if (!sample) return null
    return ({ system, turns }) => {
      const [first, ...rest] = turns
      return sample.json([{ role: 'user', content: `${system}\n\nFIRST QUESTION\n${first.content}` }, ...rest], { cache: false })
    }
  })()
  return ready
}
