import type { Attempt, Doubt, DoubtReason, Explanation, LessonPhase, Step } from '@/types/domain'
import { plain } from '@/lib/furigana'
import { ANSWER_KEYS, EVIDENCE, MISSIONS } from './missions'

/** モックのクラスメイトの思考ログを、教材データから組み立てる */
export type Rng = () => number

export function seeded(seed: number): Rng {
  let s = seed
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const pick = <T,>(xs: T[], r: Rng) => xs[Math.floor(r() * xs.length)]

export function makeDoubts(missionId: string, r: Rng): Doubt[] {
  const key = ANSWER_KEYS.find((k) => k.mission_id === missionId)!
  const doubts = key.segments
    .filter((s) => r() < (s.is_error ? 0.72 : 0.16))
    .map((s): Doubt => ({
      segment_id: s.segment_id,
      reason: pick<DoubtReason>(['differs', 'number', 'too_sure', missionId === 'osatsu' ? 'outdated' : 'differs', 'hunch'], r),
      verdict: null,
      evidence_source_id: null,
    }))
  if (doubts.length) return doubts
  return [{ segment_id: pick(key.segments, r).segment_id, reason: 'hunch', verdict: null, evidence_source_id: null }]
}

function judge(missionId: string, d: Doubt, r: Rng): Doubt {
  const key = ANSWER_KEYS.find((k) => k.mission_id === missionId)!
  const seg = key.segments.findIndex((s) => s.segment_id === d.segment_id)
  if (r() < 0.15) {
    const weak = pick(key.sources.filter((s) => !s.is_reliable), r)
    return { ...d, verdict: r() < 0.5 ? 'unknown' : 'right', evidence_source_id: weak.source_id }
  }
  const src = EVIDENCE[missionId].find(([s]) => s === seg + 1)![1]
  return {
    ...d,
    verdict: key.segments[seg].is_error ? 'wrong' : 'right',
    evidence_source_id: `${missionId}-r${src}`,
  }
}

function explain(a: Attempt, r: Rng): Omit<Explanation, 'submitted_at' | 'is_featured'> {
  const mission = MISSIONS.find((m) => m.id === a.mission_id)!
  const key = ANSWER_KEYS.find((k) => k.mission_id === a.mission_id)!
  const main = a.doubts.find((d) => d.verdict === 'wrong')
  if (!main) {
    const unsure = a.doubts.some((d) => d.verdict === 'unknown')
    return {
      body: unsure
        ? 'あやしいと思ったけれど、まだはっきり分かりませんでした。ほかの資料でも調べたいです。'
        : 'あやしいと思ったけれど、調べたら合っていました。',
      self_checks: ['where'],
    }
  }

  const text = plain(mission.segments.find((s) => s.id === main.segment_id)!.text)
  const quote = text.length > 24 ? `${text.slice(0, 22)}…` : text.replace('。', '')
  const truth = plain(key.segments.find((s) => s.segment_id === main.segment_id)!.truth!)
  const src = plain(mission.sources.find((s) => s.id === main.evidence_source_id)!.title)

  if (r() < 0.2) return { body: `${truth}と分かったので、AIはまちがっていると思いました。`, self_checks: ['truth'] }
  const after = pick(
    [
      'これからは、AIの答えをそのまま信じないで、たしかめたいです。',
      '本当っぽい言い方だったので、だまされそうになりました。',
      '1つだけでなく、ほかの資料も見たほうがいいと思いました。',
      'だれが書いた情報なのかを見ることが大切だと思います。',
      '家の人にも教えてあげたいです。',
    ],
    r,
  )
  const body = pick(
    [
      `AIは「${quote}」と言っていましたが、「${src}」で調べたら、${truth}と分かりました。${after}`,
      `わたしは「${quote}」というところを疑いました。「${src}」を読んだら、${truth}と書いてありました。${after}`,
      `「${quote}」はまちがいです。理由は「${src}」に、${truth}と書いてあったからです。${after}`,
    ],
    r,
  )
  return { body, self_checks: ['where', 'source', 'truth'] }
}

export function newAttempt(id: string, studentId: string, missionId: string, lessonId: string | null, at: string): Attempt {
  return {
    id,
    student_id: studentId,
    mission_id: missionId,
    lesson_id: lessonId,
    current_step: 'doubt',
    started_at: at,
    updated_at: at,
    question: null,
    chat: [],
    suggestions: [],
    doubts: [],
    source_views: [],
    explanation: null,
    evaluation: null,
  }
}

/** 1動作だけ進める。フェーズの先には進まない。変化がなければ null */
export function advance(a: Attempt, phase: LessonPhase, at: string, r: Rng): Attempt | null {
  const order: LessonPhase[] = ['intro', 'doubt', 'research', 'explain', 'reflect']
  const limit = order.indexOf(phase)
  const next = { ...a, updated_at: at }

  if (a.current_step === 'doubt') {
    if (!a.doubts.length) return { ...next, doubts: makeDoubts(a.mission_id, r) }
    return limit >= 2 ? { ...next, current_step: 'research' } : null
  }
  if (a.current_step === 'research') {
    const judged = a.doubts.every((d) => d.verdict)
    if (!judged) {
      const mission = MISSIONS.find((m) => m.id === a.mission_id)!
      const unread = mission.sources.filter((s) => !a.source_views.some((v) => v.source_id === s.id))
      if (a.source_views.length < 2 || (unread.length && r() < 0.35)) {
        return { ...next, source_views: [...a.source_views, { source_id: pick(unread, r).id, viewed_at: at }] }
      }
      const doubts = a.doubts.map((d) => judge(a.mission_id, d, r))
      const extra = doubts
        .map((d) => d.evidence_source_id!)
        .filter((id, i, ids) => ids.indexOf(id) === i && !a.source_views.some((v) => v.source_id === id))
      return {
        ...next,
        doubts,
        source_views: [...a.source_views, ...extra.map((source_id) => ({ source_id, viewed_at: at }))],
      }
    }
    return limit >= 3 ? { ...next, current_step: 'explain' } : null
  }
  if (a.current_step === 'explain') {
    return {
      ...next,
      current_step: 'done',
      explanation: { ...explain(a, r), is_featured: false, submitted_at: at },
    }
  }
  return null
}

/** 指定ステップまで一気に進めたログを作る（初期データ用） */
export function buildUpTo(a: Attempt, target: Step, phase: LessonPhase, at: string, r: Rng): Attempt {
  let cur = a
  while (cur.current_step !== target) {
    const n = advance(cur, phase, at, r)
    if (!n) break
    cur = n
  }
  return cur
}
