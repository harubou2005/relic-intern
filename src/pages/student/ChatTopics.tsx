import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ArrowLeft, MessagesSquare } from 'lucide-react'
import { R } from '@/components/common/Furigana'
import { Loading } from '@/components/common/States'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useMissions, useRepo, useStudentAttempts } from '@/hooks/queries'
import { levelProgress } from '@/lib/levels'
import { useSession } from '@/store/session'

/** レベル3：会話する話題を選ぶ */
export default function ChatTopics() {
  const studentId = useSession((s) => s.studentId)!
  const { data: missions } = useMissions()
  const { data: attempts } = useStudentAttempts(studentId)
  const start = useRepo('startChat')
  const navigate = useNavigate()
  if (!missions || !attempts) return <Loading />
  if (!levelProgress(attempts, missions).level3) return <Navigate to="/play" replace />

  const level3 = missions.filter((m) => m.stage === 3)
  const topics = level3.filter((m, i) => level3.findIndex((x) => x.topic_id === m.topic_id) === i)
  const isOpen = (topicId: string) =>
    attempts.some((a) => a.current_step !== 'done' && level3.some((m) => m.id === a.mission_id && m.topic_id === topicId))

  return (
    <div className="mx-auto max-w-3xl">
      <Button asChild variant="ghost">
        <Link to="/play">
          <ArrowLeft />
          もどる
        </Link>
      </Button>
      <p className="mt-2 font-round text-lg font-extrabold text-explain-deep">レベル3</p>
      <h1 className="font-round text-3xl font-extrabold leading-relaxed">
        <R>{'モットモと{話|はな}しながら{見|み}ぬこう'}</R>
      </h1>
      <p className="text-lg leading-loose">
        <R>{'{会話|かいわ}のどこかに、まちがいが1つまざるよ。{話|はな}したい{話題|わだい}をえらぼう。'}</R>
      </p>
      <ul className="mt-6 grid gap-4">
        {topics.map((m) => (
          <li key={m.topic_id}>
            <button
              type="button"
              disabled={start.isPending}
              onClick={() =>
                start.mutate([studentId, m.topic_id], { onSuccess: (a) => navigate(`/play/${a.mission_id}`) })
              }
              className="flex w-full items-center gap-4 rounded-3xl border-2 border-b-[6px] border-ink/15 bg-white p-5 text-left transition-colors hover:border-ink/40 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-research"
            >
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-explain text-white">
                <MessagesSquare className="size-7" />
              </span>
              <span className="flex-1">
                <Badge variant="secondary">{m.subject}</Badge>
                <span className="block font-round text-xl font-extrabold leading-loose">
                  <R>{m.title}</R>
                </span>
                <span className="block leading-loose">
                  <R>{isOpen(m.topic_id) ? '{続|つづ}きから{話|はな}す' : m.question}</R>
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
