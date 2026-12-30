/**
 * Ask PoLiteracy, server side. Keeps the Anthropic key off the browser and builds its own facts,
 * so a caller cannot slip in false ones.
 */
import Anthropic from '@anthropic-ai/sdk'
import { createClient } from '@supabase/supabase-js'
import { loadBallot } from '../../../src/data/loadBallot.ts'
import { stateBallot, withLocal } from '../../../src/data/place.ts'
import { buildFacts } from '../../../src/lib/facts.ts'
import { asksForAdvice, buildPrompt, DECLINE, MAX_QUESTION, readReply, type Turn } from '../_shared/assistant.ts'

const PER_VISITOR_PER_DAY = 40
const TOTAL_PER_DAY = Number(Deno.env.get('ASK_DAILY_TOTAL') ?? 2000)

const anthropic = new Anthropic()
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
const cors = { 'Access-Control-Allow-Origin': Deno.env.get('SITE_ORIGIN') ?? '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' }
const send = (body: unknown, status = 200) => Response.json(body, { status, headers: cors })

async function visitorHash(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'unknown'
  const salt = `${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}${new Date().toISOString().slice(0, 10)}`
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ip))
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('')
}

function readTurns(value: unknown): Turn[] {
  if (!Array.isArray(value)) return []
  return value.slice(-8).filter((t): t is Turn => (t?.role === 'user' || t?.role === 'assistant') && typeof t.content === 'string')
    .map((t) => ({ role: t.role, content: t.content.slice(0, 2000) }))
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const body = await req.json().catch(() => null)
    const question = typeof body?.question === 'string' ? body.question.trim() : ''
    if (!question || question.length > MAX_QUESTION || !/^\d{5}$/.test(body?.zip ?? '')) return send({ error: 'Send a question and a ZIP code.' }, 400)
    if (asksForAdvice(question)) return send({ text: DECLINE, source_urls: [] })

    const { data: allowed, error } = await db.rpc('claim_question', { p_visitor: await visitorHash(req), p_per_visitor: PER_VISITOR_PER_DAY, p_total: TOTAL_PER_DAY })
    if (error) throw new Error(error.message)
    if (!allowed) return send({ error: 'Daily limit reached.' }, 429)

    const ward = /^\d{1,2}$/.test(body.ward ?? '') ? String(body.ward) : null
    const ballot = await withLocal((await loadBallot(db, body.zip, ward)) ?? stateBallot(body.zip))
    const { system, urls } = buildPrompt(buildFacts(ballot))

    const response = await anthropic.beta.messages.create({
      model: 'claude-opus-5-6',
      max_tokens: 16000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
      messages: [...readTurns(body.history), { role: 'user', content: question }],
      output_config: {
        effort: 'low',
        format: {
          type: 'json_schema',
          schema: { type: 'object', properties: { answer: { type: 'string' }, sources: { type: 'array', items: { type: 'integer' } } }, required: ['answer', 'sources'], additionalProperties: false },
        },
      },
    })
    if (response.stop_reason === 'refusal') return send({ text: 'I can’t help with that one. Try asking about an office, a measure, a candidate, or a date.', source_urls: [] })
    if (response.stop_reason !== 'end_turn') throw new Error(`No usable answer: ${response.stop_reason}`)
    const text = response.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('')
    return send(readReply(JSON.parse(text), urls))
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return send({ error: 'Too many questions right now.' }, 429)
    // The question itself is never logged.
    console.error('ask failed:', e instanceof Error ? e.message : 'unknown error')
    return send({ error: 'The assistant could not answer.' }, 500)
  }
})
