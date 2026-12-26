import { Link } from 'react-router-dom'
import { ArrowRight, ClipboardPen } from 'lucide-react'
import { Loading } from '@/components/common/States'
import { Meter } from '@/components/teacher/Meter'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useTeacherData } from '@/hooks/useTeacherData'
import { plain } from '@/lib/furigana'
import { PHASES, phaseIndex } from '@/lib/labels'
import { classMetrics } from '@/lib/scoring'

export default function TeacherHome() {
  const d = useTeacherData()
  if (!d) return <Loading />
  const past = d.lessons.filter((l) => l.status === 'finished')
  const waiting = d.attempts.filter((a) => a.lesson_id && a.current_step === 'done' && !a.evaluation?.grade).length
  const liveDone = d.live ? d.ofLesson(d.live.id).filter((a) => a.current_step === 'done').length : 0

  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-bold">{d.cls.name}</h1>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <section className="flex flex-col justify-between gap-6 rounded-xl bg-board p-6 text-white sm:p-8">
          {d.live ? (
            <>
              <div>
                <p className="font-bold text-sun">授業中</p>
                <h2 className="mt-1 text-3xl font-bold leading-snug">{plain(d.mission(d.live.mission_id).title)}</h2>
                <p className="mt-3 text-lg">
                  いまは「{PHASES[phaseIndex(d.live.phase)].label}」の時間　提出 {liveDone}／{d.students.length}人
                </p>
              </div>
              <Button asChild size="lg" className="self-start bg-sun text-ink hover:bg-sun-soft">
                <Link to="/teacher/lesson">
                  授業の画面へ
                  <ArrowRight />
                </Link>
              </Button>
            </>
          ) : (
            <>
              <div>
                <h2 className="text-3xl font-bold leading-snug">つぎの授業をはじめましょう</h2>
                <p className="mt-3 text-lg">教材を選ぶと、45分の進行と児童の画面がまとめて準備されます。</p>
              </div>
              <Button asChild size="lg" className="self-start bg-sun text-ink hover:bg-sun-soft">
                <Link to="/teacher/missions">
                  教材を選ぶ
                  <ArrowRight />
                </Link>
              </Button>
            </>
          )}
        </section>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">クラスコード</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-5xl font-bold tracking-[0.12em]">{d.cls.join_code}</p>
              <p className="mt-2 text-sm text-muted-foreground">児童が最初の画面で入力します</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">評価がまだの説明</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap items-end justify-between gap-3">
              <p className="text-4xl font-bold">
                {waiting}
                <span className="ml-1 text-lg">件</span>
              </p>
              <Button asChild variant="outline">
                <Link to="/teacher/students">
                  <ClipboardPen />
                  評価する
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>これまでの授業</CardTitle>
          <CardDescription>提出した児童のうち、それぞれができていた人数です。</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="divide-y">
            {past.map((l) => {
              const m = classMetrics(d.ofLesson(l.id), d.key(l.mission_id))
              return (
                <li key={l.id} className="grid gap-4 py-5 lg:grid-cols-[1.2fr_3fr_auto] lg:items-center">
                  <div>
                    <p className="text-sm text-muted-foreground">{new Date(l.started_at).toLocaleDateString('ja-JP', { month: 'long', day: 'numeric' })}</p>
                    <h3 className="text-lg font-bold">{plain(d.mission(l.mission_id).title)}</h3>
                  </div>
                  <dl className="grid gap-4 sm:grid-cols-3">
                    {[
                      { t: 'まちがいを全部見ぬいた', v: m.foundAll, c: 'bg-doubt' },
                      { t: '信頼できる資料で確かめた', v: m.reliable, c: 'bg-research' },
                      { t: '根拠をそろえて説明した', v: m.reasoned, c: 'bg-explain' },
                    ].map((x) => (
                      <div key={x.t}>
                        <dt className="text-sm">{x.t}</dt>
                        <dd>
                          <span className="text-lg font-bold">
                            {x.v}
                            <span className="text-sm font-normal">／{m.submitted}人</span>
                          </span>
                          <Meter value={x.v} max={m.submitted} color={x.c} className="mt-1" />
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <Button asChild variant="outline">
                    <Link to={`/teacher/review/${l.id}`}>ふり返りを見る</Link>
                  </Button>
                </li>
              )
            })}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
