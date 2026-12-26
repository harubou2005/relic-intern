import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Download } from 'lucide-react'
import { Empty, Loading } from '@/components/common/States'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Label, Switch } from '@/components/ui/form-controls'
import { useStudentName, useTeacherData } from '@/hooks/useTeacherData'
import { downloadEvaluationCsv } from '@/lib/csv'
import { levelProgress } from '@/lib/levels'
import { plain } from '@/lib/furigana'
import { STEPS } from '@/lib/labels'

export default function Students() {
  const d = useTeacherData()
  const name = useStudentName()
  const [onlyWaiting, setOnlyWaiting] = useState(false)
  if (!d) return <Loading />

  const lessons = [...d.lessons].reverse()
  const find = (sid: string, lid: string) => d.attempts.find((a) => a.student_id === sid && a.lesson_id === lid)
  const advanced = (sid: string) => {
    const p = levelProgress(d.attempts.filter((a) => a.student_id === sid), d.missions)
    return p.c2 + p.c3 ? `質問${p.c2}回・会話${p.c3}回` : '—'
  }
  const rows = d.students.filter(
    (s) =>
      !onlyWaiting || lessons.some((l) => {
        const a = find(s.id, l.id)
        return a?.current_step === 'done' && !a.evaluation?.grade
      }),
  )

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">児童の記録</h1>
          <p className="mt-1 text-muted-foreground">名前を押すと、思考プロセスを見ながら評価できます。</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Label htmlFor="waiting">未評価だけ表示</Label>
            <Switch id="waiting" checked={onlyWaiting} onCheckedChange={setOnlyWaiting} />
          </div>
          <Button variant="outline" onClick={() => downloadEvaluationCsv(d.students, lessons, d.attempts, d.missions)}>
            <Download />
            CSVで書き出す
          </Button>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="mt-6">
          <Empty title="未評価の説明はありません">提出された説明は、すべて評価済みです。</Empty>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border bg-white">
          <table className="w-full min-w-[36rem] border-collapse text-left">
            <thead>
              <tr className="border-b bg-secondary text-sm">
                <th scope="col" className="sticky left-0 bg-secondary px-4 py-3">児童</th>
                {lessons.map((l) => (
                  <th key={l.id} scope="col" className="px-4 py-3">
                    <span className="block font-normal text-muted-foreground">
                      {new Date(l.started_at).toLocaleDateString('ja-JP', { month: 'numeric', day: 'numeric' })}
                    </span>
                    {plain(d.mission(l.mission_id).title)}
                  </th>
                ))}
                <th scope="col" className="px-4 py-3">レベル2・3</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.id} className="border-b last:border-0">
                  <th scope="row" className="sticky left-0 whitespace-nowrap bg-white px-2 py-1">
                    <Link
                      to={`/teacher/students/${s.id}`}
                      className="flex min-h-11 items-center rounded-md px-2 text-research-deep underline underline-offset-4 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {name(s)}
                    </Link>
                  </th>
                  {lessons.map((l) => {
                    const a = find(s.id, l.id)
                    return (
                      <td key={l.id} className="px-4 py-1">
                        {a?.evaluation?.grade ? (
                          <span className="text-lg font-bold">{a.evaluation.grade}</span>
                        ) : a?.current_step === 'done' ? (
                          <Badge variant="sun">未評価</Badge>
                        ) : (
                          <span className="text-sm text-muted-foreground">{a ? `${STEPS[a.current_step]}のとちゅう` : '—'}</span>
                        )}
                      </td>
                    )
                  })}
                  <td className="whitespace-nowrap px-4 py-1 text-sm">{advanced(s.id)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
