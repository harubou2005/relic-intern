import type { Attempt, Mission } from '@/types/domain'

/** レベル3で会話する回数 */
export const CHAT_TURNS = 4

/** つぎのレベルに進むために必要なクリア数 */
export const NEED = { level2: 2, level3: 1 }

export function levelProgress(attempts: Attempt[], missions: Mission[]) {
  const cleared = (stage: number) => {
    const ids = new Set(missions.filter((m) => m.stage === stage).map((m) => m.id))
    const done = attempts.filter((a) => a.current_step === 'done' && ids.has(a.mission_id))
    // レベル1は同じクイズのやり直しを数えない
    return stage === 1 ? new Set(done.map((a) => a.mission_id)).size : done.length
  }
  const c1 = cleared(1)
  const c2 = cleared(2)
  const level2 = c1 >= NEED.level2
  return { c1, c2, c3: cleared(3), level2, level3: level2 && c2 >= NEED.level3 }
}
