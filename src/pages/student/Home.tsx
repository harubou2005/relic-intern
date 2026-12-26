import { Link } from 'react-router-dom'
import { ArrowRight, BookMarked, Lock, Star } from 'lucide-react'
import { R } from '@/components/common/Furigana'
import { Hanamaru } from '@/components/common/Hanamaru'
import { Mottomo } from '@/components/common/Mottomo'
import { Loading } from '@/components/common/States'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useLessons, useMissions, useStudentAttempts } from '@/hooks/queries'
import { STAGES } from '@/lib/labels'
import { levelProgress, NEED } from '@/lib/levels'
import { cn } from '@/lib/utils'
import { useSession } from '@/store/session'
import type { Attempt } from '@/types/domain'

const stepLabel = (a?: Attempt) => {
  if (!a) return 'はじめる'
  if (a.current_step === 'done') return '{結果|けっか}を{見|み}る'
  return '{続|つづ}きから'
}
const href = (id: string, a?: Attempt) => (a?.current_step === 'done' ? `/play/${id}/result` : `/play/${id}`)

export default function StudentHome() {
  const { classId, studentId } = useSession()
  const { data: missions } = useMissions()
  const { data: attempts } = useStudentAttempts(studentId)
  const { data: lessons } = useLessons(classId)
  if (!missions || !attempts || !lessons) return <Loading />

  const live = lessons.find((l) => l.status === 'live')
  const today = missions.find((m) => m.id === live?.mission_id)
  const todays = attempts.find((a) => a.lesson_id === live?.id)
  const others = missions.filter((m) => m.stage === 1 && m.id !== today?.id)
  const latest = (id: string) => attempts.find((a) => a.mission_id === id)
  const p = levelProgress(attempts, missions)
  const cleared = attempts.filter((a) => a.current_step === 'done').length

  return (
    <div className="grid gap-10">
      {today ? (
        <section className="overflow-hidden rounded-3xl border-4 border-ink bg-sun">
          <div className="grid items-end gap-4 p-6 pb-0 sm:grid-cols-[1fr_auto] sm:p-9 sm:pb-0">
            <div className="sm:pb-9">
              <p className="font-bold leading-loose">
                <R>{'{今日|きょう}の{授業|じゅぎょう}のミッション'}</R>
              </p>
              <h1 className="mt-4 font-round text-4xl font-extrabold leading-normal sm:text-5xl sm:leading-normal">
                <R>{today.title}</R>
              </h1>
              <p className="mt-2 text-lg leading-loose">
                <R>{'モットモの{答|こた}えにまざったまちがいを{見|み}つけよう。'}</R>
              </p>
              <Button asChild variant="ink" size="xl" className="mt-4">
                <Link to={href(today.id, todays)}>
                  <span>
                    <R>{stepLabel(todays)}</R>
                  </span>
                  <ArrowRight />
                </Link>
              </Button>
            </div>
            <Mottomo mood={todays?.current_step === 'done' ? 'caught' : 'sure'} className="mx-auto w-40 sm:w-60" />
          </div>
        </section>
      ) : (
        <section className="flex items-center gap-4 rounded-3xl border-2 border-ink/15 bg-white p-6">
          <Mottomo mood="happy" className="w-20 shrink-0" />
          <h1 className="font-round text-xl font-extrabold leading-loose">
            <R>{'{好|す}きなミッションにちょうせんしよう！'}</R>
          </h1>
        </section>
      )}

      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-round text-2xl font-extrabold leading-relaxed">
            <span className="mr-2 rounded-lg bg-doubt px-3 py-1 text-lg text-white">レベル1</span>
            <R>{STAGES[1]}</R>
          </h2>
          <Button asChild variant="paper">
            <Link to="/play/notebook">
              <BookMarked />
              <span>
                <R>{`{見|み}ぬきノート（${cleared}）`}</R>
              </span>
            </Link>
          </Button>
        </div>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {others.map((m) => {
            const a = latest(m.id)
            return (
              <li key={m.id}>
                <Link
                  to={href(m.id, a)}
                  className="flex h-full min-h-32 items-center gap-4 rounded-3xl border-2 border-b-[6px] border-ink/15 bg-white p-5 transition-colors hover:border-ink/40 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-research"
                >
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="secondary">{m.subject}</Badge>
                      <span className="flex text-ink" role="img" aria-label={`むずかしさ ${m.level}／3`}>
                        {[1, 2, 3].map((n) => (
                          <Star key={n} className={n <= m.level ? 'size-4 fill-sun' : 'size-4 text-ink/25'} />
                        ))}
                      </span>
                    </div>
                    <h3 className="mt-2 font-round text-xl font-extrabold leading-relaxed">
                      <R>{m.title}</R>
                    </h3>
                    <p className="mt-1 font-bold leading-relaxed text-research-deep">
                      <R>{stepLabel(a)}</R>
                    </p>
                  </div>
                  {a?.current_step === 'done' ? (
                    <Hanamaru className="w-20 shrink-0" />
                  ) : (
                    <span aria-hidden className="grid size-20 shrink-0 place-items-center rounded-full border-4 border-dashed border-ink/20 font-round text-3xl font-extrabold text-ink/35">
                      ?
                    </span>
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
        <p className="mt-4 text-lg font-bold leading-loose">
          <R>
            {p.level2
              ? `${p.c1}{問|もん}クリア！ レベル2がひらいているよ。`
              : `あと${NEED.level2 - p.c1}{問|もん}クリアで、レベル2がひらくよ。`}
          </R>
        </p>
      </section>

      <section className="grid gap-5 md:grid-cols-2">
        <LevelCard
          stage={2}
          open={p.level2}
          to="/play/ask"
          color="bg-research"
          text="{自分|じぶん}で{質問|しつもん}を{作|つく}って、モットモの{答|こた}えが{正|ただ}しいかたしかめる"
          lock={`レベル1を${NEED.level2}{問|もん}クリアするとひらくよ`}
        />
        <LevelCard
          stage={3}
          open={p.level3}
          to="/play/chat"
          color="bg-explain"
          text="モットモと{会話|かいわ}しながら、どこかにまざるまちがいを{見|み}つける"
          lock={`レベル2を${NEED.level3}{回|かい}クリアするとひらくよ`}
        />
      </section>
    </div>
  )
}

function LevelCard(props: { stage: 2 | 3; open: boolean; to: string; color: string; text: string; lock: string }) {
  const { stage, open, to, color, text, lock } = props
  return (
    <div className={cn('flex flex-col items-start rounded-3xl p-6 sm:p-7', open ? `${color} text-white` : 'border-2 border-dashed border-ink/30 bg-white')}>
      <p className="flex items-center gap-2 font-round text-lg font-extrabold">
        {!open && <Lock className="size-5" />}
        レベル{stage}
      </p>
      <h2 className="mt-1 font-round text-2xl font-extrabold leading-loose">
        <R>{STAGES[stage]}</R>
      </h2>
      <p className="mb-4 flex-1 text-lg leading-loose">
        <R>{text}</R>
      </p>
      {open ? (
        <Button asChild variant="paper" size="xl">
          <Link to={to}>
            ちょうせんする
            <ArrowRight />
          </Link>
        </Button>
      ) : (
        <p className="font-bold leading-loose">
          <R>{lock}</R>
        </p>
      )}
    </div>
  )
}
