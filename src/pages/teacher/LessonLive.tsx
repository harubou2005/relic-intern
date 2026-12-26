import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Hand, MessagesSquare } from 'lucide-react'
import { Empty, Loading } from '@/components/common/States'
import { ProcessView } from '@/components/teacher/ProcessView'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Dialog, DialogDescription, DialogHeader, DialogTitle, SheetContent } from '@/components/ui/dialog'
import { useRepo } from '@/hooks/queries'
import { useNow } from '@/hooks/useNow'
import { useStudentName, useTeacherData } from '@/hooks/useTeacherData'
import { plain } from '@/lib/furigana'
import { PHASES, phaseIndex, STEPS } from '@/lib/labels'
import { cn } from '@/lib/utils'
import type { Lesson, Step } from '@/types/domain'

const LANES: { step: Step; head: string }[] = [
  { step: 'doubt', head: 'bg-doubt text-white' },
  { step: 'research', head: 'bg-research text-white' },
  { step: 'explain', head: 'bg-explain text-white' },
  { step: 'done', head: 'bg-sun text-ink' },
]
const STUCK_MIN = 5

function Timer({ lesson }: { lesson: Lesson }) {
  const now = useNow()
  const total = PHASES[phaseIndex(lesson.phase)].minutes * 60
  const left = Math.max(0, total - Math.floor((now - Date.parse(lesson.phase_started_at)) / 1000))
  return (
    <div className="text-center">
      <p className="text-sm">{left ? 'のこり時間' : '時間になりました'}</p>
      <p role="timer" className={cn('text-6xl font-bold tabular-nums leading-tight', !left && 'text-sun')}>
        {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
      </p>
    </div>
  )
}

export default function LessonLive() {
  const d = useTeacherData()
  const name = useStudentName()
  const now = useNow(15_000)
  const navigate = useNavigate()
  const setPhase = useRepo('setLessonPhase')
  const finish = useRepo('finishLesson')
  const [openId, setOpenId] = useState<string | null>(null)
  if (!d) return <Loading />

  if (!d.live) {
    return (
      <Empty title="進行中の授業はありません">
        <p>教材を選ぶと、45分の授業をはじめられます。</p>
        <Button asChild className="mt-4">
          <Link to="/teacher/missions">教材を選ぶ</Link>
        </Button>
      </Empty>
    )
  }

  const lesson = d.live
  const mission = d.mission(lesson.mission_id)
  const attempts = d.ofLesson(lesson.id)
  const at = phaseIndex(lesson.phase)
  const next = PHASES[at + 1]
  const notStarted = d.students.filter((s) => !attempts.some((a) => a.student_id === s.id))
  const selected = attempts.find((a) => a.id === openId)
  const selectedStudent = d.students.find((s) => s.id === selected?.student_id)

  return (
    <div className="grid gap-6">
      <section className="rounded-xl bg-board p-5 text-white sm:p-7">
        <div className="grid items-center gap-5 md:grid-cols-[1fr_auto]">
          <div>
            <h1 className="font-bold text-white/90">{plain(mission.title)}</h1>
            <p className="mt-2 text-2xl font-bold leading-relaxed sm:text-3xl sm:leading-relaxed">{PHASES[at].prompt}</p>
          </div>
          <Timer lesson={lesson} />
        </div>

        <ol className="mt-6 grid grid-cols-5 gap-1.5 sm:gap-2">
          {PHASES.map((p, i) => (
            <li key={p.id}>
              <button
                type="button"
                aria-current={i === at ? 'step' : undefined}
                onClick={() => i !== at && setPhase.mutate([lesson.id, p.id])}
                className={cn(
                  'flex min-h-14 w-full flex-col items-center justify-center rounded-lg px-1 text-xs font-bold leading-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sun sm:text-base',
                  i === at ? 'bg-sun text-ink' : 'bg-board-deep hover:bg-black/30',
                )}
              >
                {p.label}
                <span className="text-xs font-normal">{p.minutes}分</span>
              </button>
            </li>
          ))}
        </ol>

        <div className="mt-5 flex flex-wrap justify-end gap-3">
          {next ? (
            <Button size="lg" className="bg-white text-board hover:bg-sun-soft" onClick={() => setPhase.mutate([lesson.id, next.id])}>
              「{next.label}」へ進む
              <ArrowRight />
            </Button>
          ) : (
            <Button asChild size="lg" className="bg-white text-board hover:bg-sun-soft">
              <Link to={`/teacher/review/${lesson.id}`}>
                <MessagesSquare />
                みんなの考えを映す
              </Link>
            </Button>
          )}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button size="lg" className="border border-white/50 hover:bg-board-deep">
                授業を終える
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogTitle>授業を終えますか？</AlertDialogTitle>
              <AlertDialogDescription>
                提出は {attempts.filter((a) => a.current_step === 'done').length}／{d.students.length}人です。終えたあとも、児童は続きに取り組めて、記録はこの授業に残ります。
              </AlertDialogDescription>
              <AlertDialogFooter>
                <AlertDialogCancel>続ける</AlertDialogCancel>
                <AlertDialogAction onClick={() => finish.mutate([lesson.id], { onSuccess: () => navigate(`/teacher/review/${lesson.id}`) })}>
                  終えてふり返りへ
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </section>

      <section>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-bold">みんなのいま</h2>
          <p className="text-sm text-muted-foreground">名前を押すと、考えのとちゅうを見られます</p>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {LANES.map((lane) => {
            const list = attempts
              .filter((a) => a.current_step === lane.step)
              .map((a) => ({ a, s: d.students.find((s) => s.id === a.student_id)! }))
              .sort((x, y) => x.s.number - y.s.number)
            return (
              <section key={lane.step} className="overflow-hidden rounded-xl border bg-white">
                <h3 className={cn('flex items-center justify-between px-4 py-3 text-lg font-bold', lane.head)}>
                  {STEPS[lane.step]}
                  <span>{list.length}人</span>
                </h3>
                <ul className="grid min-h-20 grid-cols-2 content-start gap-2 p-3 xl:min-h-52">
                  {list.map(({ a, s }) => {
                    const idle = Math.floor((now - Date.parse(a.updated_at)) / 60_000)
                    const stuck = lane.step !== 'done' && lesson.phase !== 'intro' && idle >= STUCK_MIN
                    return (
                      <li key={a.id}>
                        <button
                          type="button"
                          onClick={() => setOpenId(a.id)}
                          className={cn(
                            'min-h-12 w-full rounded-lg border px-2.5 py-1.5 text-left font-bold transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                            stuck && 'border-2 border-ink bg-sun-soft',
                          )}
                        >
                          {name(s)}
                          {stuck && (
                            <span className="flex items-center gap-0.5 whitespace-nowrap text-xs font-normal">
                              <Hand className="size-3.5 shrink-0" />
                              {idle > 45 ? '45分以上' : `${idle}分`}動きなし
                            </span>
                          )}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </section>
            )
          })}
        </div>
        {notStarted.length > 0 && (
          <p className="mt-4 leading-relaxed">
            <strong>まだはじめていない人（{notStarted.length}人）：</strong>
            {notStarted.map(name).join('、')}
          </p>
        )}
      </section>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setOpenId(null)}>
        {selected && selectedStudent && (
          <SheetContent>
            <DialogHeader>
              <DialogTitle>{name(selectedStudent)}</DialogTitle>
              <DialogDescription>
                {plain(mission.title)}・{STEPS[selected.current_step]}
              </DialogDescription>
            </DialogHeader>
            <ProcessView attempt={selected} mission={mission} answer={d.key(mission.id)} />
          </SheetContent>
        )}
      </Dialog>
    </div>
  )
}
