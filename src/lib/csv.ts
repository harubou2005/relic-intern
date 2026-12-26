import type { Attempt, Lesson, Mission, Student } from '@/types/domain'
import { plain } from './furigana'
import { REASONS, STEPS, VERDICTS } from './labels'

/** Excel で開いても式として実行されないようにし、改行・カンマも壊れない形にする */
const cell = (v: string | number) => {
  const s = String(v)
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s
  return `"${safe.replace(/"/g, '""')}"`
}

export function downloadEvaluationCsv(students: Student[], lessons: Lesson[], attempts: Attempt[], missions: Mission[]) {
  const rows: (string | number)[][] = [
    ['番号', '名前', '授業日', '教材', '状況', '疑った箇所と理由・判定', '証拠にした資料', '説明', '評価', '先生コメント'],
  ]
  for (const s of students) {
    for (const l of lessons) {
      const a = attempts.find((x) => x.student_id === s.id && x.lesson_id === l.id)
      const m = missions.find((x) => x.id === l.mission_id)!
      const evidence = [...new Set(a?.doubts.map((d) => d.evidence_source_id).filter(Boolean))]
      rows.push([
        s.number,
        s.display_name,
        new Date(l.started_at).toLocaleDateString('ja-JP'),
        plain(m.title),
        a ? STEPS[a.current_step] : '記録なし',
        (a?.doubts ?? [])
          .map((d) => {
            const text = plain(m.segments.find((x) => x.id === d.segment_id)!.text)
            return `${text}（${plain(REASONS[d.reason])}${d.verdict ? `→${plain(VERDICTS[d.verdict])}` : ''}）`
          })
          .join('\n'),
        evidence.map((id) => plain(m.sources.find((x) => x.id === id)!.title)).join('\n'),
        a?.explanation?.body ?? '',
        a?.evaluation?.grade ?? '',
        a?.evaluation?.comment ?? '',
      ])
    }
  }
  const csv = '\uFEFF' + rows.map((r) => r.map(cell).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = '思考ログ_観点別評価.csv'
  link.click()
  URL.revokeObjectURL(url)
}
