import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Empty, Loading } from '@/components/common/States'
import { EvaluationForm } from '@/components/teacher/EvaluationForm'
import { ProcessView } from '@/components/teacher/ProcessView'
import { Button } from '@/components/ui/button'
import { useStudentName, useTeacherData } from '@/hooks/useTeacherData'
import { plain } from '@/lib/furigana'
import { STEPS } from '@/lib/labels'

export default function StudentDetail() {
  const { studentId } = useParams()
  const d = useTeacherData()
  const name = useStudentName()
  if (!d) return <Loading />
  const i = d.students.findIndex((s) => s.id === studentId)
  const s = d.students[i]
  if (!s) return <Empty title="児童が見つかりません">「児童の記録」から選び直してください。</Empty>

  const attempts = d.attempts
    .filter((a) => a.student_id === s.id && d.mission(a.mission_id) && d.key(a.mission_id))
    .sort((a, b) => b.started_at.localeCompare(a.started_at))
  const prev = d.students[i - 1]
  const next = d.students[i + 1]

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="ghost">
          <Link to="/teacher/students">
            <ArrowLeft />
            一覧へ
          </Link>
        </Button>
        <nav className="flex gap-2" aria-label="前後の児童">
          {prev && (
            <Button asChild variant="outline">
              <Link to={`/teacher/students/${prev.id}`}>
                <ArrowLeft />
                {name(prev)}
              </Link>
            </Button>
          )}
          {next && (
            <Button asChild variant="outline">
              <Link to={`/teacher/students/${next.id}`}>
                {name(next)}
                <ArrowRight />
              </Link>
            </Button>
          )}
        </nav>
      </div>
      <h1 className="mt-4 text-2xl font-bold">{name(s)}</h1>

      <div className="mt-5 grid gap-6">
        {attempts.map((a) => (
          <article key={a.id} className="rounded-xl border bg-white p-5 sm:p-7">
            <header className="mb-5 border-b pb-4">
              <h2 className="text-xl font-bold">{plain(d.mission(a.mission_id).title)}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {new Date(a.started_at).toLocaleDateString('ja-JP')}・{a.lesson_id ? '授業' : '自主学習'}・レベル{d.mission(a.mission_id).stage}・{STEPS[a.current_step]}
              </p>
              {a.question && <p className="mt-2 font-bold">児童の質問：「{a.question}」</p>}
            </header>
            <div className="grid gap-8 xl:grid-cols-[3fr_2fr] xl:items-start">
              <ProcessView attempt={a} mission={d.mission(a.mission_id)} answer={d.key(a.mission_id)} />
              {a.current_step === 'done' ? (
                <EvaluationForm key={a.id} attempt={a} />
              ) : (
                <p className="rounded-xl bg-secondary p-5 text-sm">説明が提出されると、ここで評価できます。</p>
              )}
            </div>
          </article>
        ))}
        {attempts.length === 0 && <Empty title="まだ記録がありません">ミッションに取り組むと、ここに思考プロセスが残ります。</Empty>}
      </div>
    </div>
  )
}
