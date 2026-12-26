import type { AnswerKey, Attempt } from '@/types/domain'

export const errorIds = (key: AnswerKey) => key.segments.filter((s) => s.is_error).map((s) => s.segment_id)
const reliableIds = (key: AnswerKey) =>
  new Set(key.sources.filter((s) => s.is_reliable).map((s) => s.source_id))

/** 疑った文のうち、本当にまちがいだったものの数 */
export function foundErrors(a: Attempt, key: AnswerKey) {
  const errs = errorIds(key)
  return a.doubts.filter((d) => errs.includes(d.segment_id)).length
}

/** 信頼できる資料を証拠に選べたか */
export function usedReliableEvidence(a: Attempt, key: AnswerKey) {
  const ok = reliableIds(key)
  return a.doubts.some((d) => d.evidence_source_id && ok.has(d.evidence_source_id))
}

/** 「どこが・何で・本当は」を自己チェックで3つとも満たしたか */
export const hasFullReasoning = (a: Attempt) => a.explanation?.self_checks.length === 3

/** 児童へのフィードバック用の星（1〜3）。成績ではなく、次に意識することを伝えるためのもの */
export function stars(a: Attempt, key: AnswerKey) {
  const errs = errorIds(key)
  const found = foundErrors(a, key)
  const doubtedAll = a.doubts.length === key.segments.length
  const doubt = found === errs.length && !doubtedAll ? 3 : found > 0 || !errs.length ? 2 : 1

  const verdictsRight = a.doubts.every((d) =>
    errs.includes(d.segment_id) ? d.verdict === 'wrong' : d.verdict === 'right',
  )
  const reliable = usedReliableEvidence(a, key)
  const research = verdictsRight && reliable ? 3 : verdictsRight || reliable ? 2 : 1

  const explain = Math.max(1, a.explanation?.self_checks.length ?? 0)
  return { doubt, research, explain }
}

export interface ClassMetrics {
  submitted: number
  foundAll: number
  reliable: number
  reasoned: number
}

/** 提出済みの児童を母数にしたクラス集計（人数） */
export function classMetrics(attempts: Attempt[], key: AnswerKey): ClassMetrics {
  const done = attempts.filter((a) => a.current_step === 'done')
  const total = errorIds(key).length
  return {
    submitted: done.length,
    foundAll: done.filter((a) => foundErrors(a, key) === total).length,
    reliable: done.filter((a) => usedReliableEvidence(a, key)).length,
    reasoned: done.filter(hasFullReasoning).length,
  }
}
