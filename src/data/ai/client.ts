import type { AiRequest, AiResults } from './contract'

let status: Promise<boolean> | null = null

/** サーバーにAPIキーが設定されているか。なければ台本で動かす */
export function isAiReady() {
  status ??= fetch('/api/ai')
    .then(async (r) => r.ok && ((await r.json()) as { ready?: boolean }).ready === true)
    .catch(() => false)
  return status
}

export async function callAi<T extends AiRequest['type']>(req: Extract<AiRequest, { type: T }>): Promise<AiResults[T]> {
  const res = await fetch('/api/ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
    signal: AbortSignal.timeout(180_000),
  })
  if (!res.ok) throw new Error(`AIの返事を受け取れませんでした（${res.status}）`)
  return (await res.json()) as AiResults[T]
}
