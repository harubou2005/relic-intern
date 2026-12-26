import { z } from 'zod'

/** ブラウザとサーバー（server/ai.ts）でやりとりするデータの形 */
const statement = z.object({ text: z.string().max(600), is_error: z.boolean(), truth: z.string().max(600).nullable() })
export type Statement = z.infer<typeof statement>

export const aiRequest = z.discriminatedUnion('type', [
  z.object({ type: z.literal('ask'), question: z.string().min(1).max(80) }),
  z.object({ type: z.literal('topic'), topic: z.string().min(1).max(60) }),
  z.object({
    type: z.literal('chat'),
    topic: z.string().max(100),
    history: z.array(statement.extend({ question: z.string().max(60) })).max(8),
    question: z.string().min(1).max(60),
    turns: z.number().int().min(1).max(8),
  }),
  z.object({ type: z.literal('research'), topic: z.string().max(100), statements: z.array(statement).min(1).max(8) }),
])
export type AiRequest = z.infer<typeof aiRequest>

/** ok=false のときは message に、児童への断りの言葉が入る */
export interface AskResult {
  ok: boolean
  message: string
  title: string
  subject: string
  sentences: Statement[]
}
export interface TopicResult {
  ok: boolean
  message: string
  title: string
  subject: string
  suggestions: string[]
}
export interface ChatResult extends Statement {
  ok: boolean
  message: string
  suggestions: string[]
}
export interface ResearchResult {
  checks: { is_error: boolean; truth: string | null; explanation: string }[]
  sources: {
    kind: 'official' | 'book' | 'blog' | 'sns'
    title: string
    body: string
    url: string | null
    is_reliable: boolean
    note: string
  }[]
}
export interface AiResults {
  ask: AskResult
  topic: TopicResult
  chat: ChatResult
  research: ResearchResult
}
