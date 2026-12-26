import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ArrowLeft, MessagesSquare } from 'lucide-react'
import { R } from '@/components/common/Furigana'
import { Loading } from '@/components/common/States'
import { Badge } from '@/components/ui/badge'
import { PrivacyNote } from '@/components/student/PrivacyNote'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/form-controls'
import { useAiReady, useMissions, useRepo, useStudentAttempts } from '@/hooks/queries'
import { plain } from '@/lib/furigana'
import { levelProgress } from '@/lib/levels'
import { useSession } from '@/store/session'

/** レベル3：会話する話題を選ぶ */
export default function ChatTopics() {
  const studentId = useSession((s) => s.studentId)!
  const { data: missions } = useMissions()
  const { data: attempts } = useStudentAttempts(studentId)
  const start = useRepo('startChat')
  const navigate = useNavigate()
  const { data: ai } = useAiReady()
  const [text, setText] = useState('')
  const [lost, setLost] = useState<string | null>(null)
  if (!missions || !attempts || ai === undefined) return <Loading />
  if (!levelProgress(attempts, missions).level3) return <Navigate to="/play" replace />

  const level3 = missions.filter((m) => m.stage === 3 && !m.generated)
  const topics = level3.filter((m, i) => level3.findIndex((x) => x.topic_id === m.topic_id) === i)
  const isOpen = (topicId: string) =>
    attempts.some((a) => a.current_step !== 'done' && level3.some((m) => m.id === a.mission_id && m.topic_id === topicId))

  const unfinished = attempts.filter(
    (a) => a.current_step !== 'done' && missions.some((m) => m.id === a.mission_id && m.stage === 3 && m.generated),
  )

  async function begin(topic: string) {
    setLost(null)
    try {
      const { attempt, message } = await start.mutateAsync([studentId, topic])
      if (attempt) navigate(`/play/${attempt.mission_id}`)
      else setLost(message)
    } catch {
      // 失敗は useRepo が知らせる
    }
  }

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
        <R>{'{会話|かいわ}のどこかに、まちがいがまざるよ。{話|はな}したい{話題|わだい}を{決|き}めよう。'}</R>
      </p>
      {unfinished.map((a) => (
        <Button key={a.id} asChild variant="paper" className="mr-2 mt-3 h-auto">
          <Link to={`/play/${a.mission_id}`}>
            <span>
              <R>{`{続|つづ}きから：${missions.find((m) => m.id === a.mission_id)!.title}`}</R>
            </span>
          </Link>
        </Button>
      ))}
      {ai && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            void begin(text.trim())
          }}
          className="mt-6 rounded-3xl border-4 border-ink bg-white p-5 sm:p-7"
        >
          <label htmlFor="topic" className="font-round text-xl font-extrabold leading-loose">
            <R>{'{何|なに}について{話|はな}したい？'}</R>
          </label>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <Input
              id="topic"
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={60}
              placeholder="サッカー、火山、おすし など"
              className="h-14 border-2 text-lg"
            />
            <Button type="submit" variant="explain" size="xl" className="whitespace-nowrap" disabled={!text.trim() || start.isPending}>
              <span>
                <R>{start.isPending ? '{準備中|じゅんびちゅう}…' : '{話|はな}しはじめる'}</R>
              </span>
            </Button>
          </div>
          <PrivacyNote />
        </form>
      )}
      <div aria-live="polite">
        {lost && (
          <p className="mt-4 rounded-xl bg-doubt-soft px-4 py-3 font-bold leading-loose text-doubt-deep">
            <R>{lost}</R>
          </p>
        )}
      </div>
      <ul className="mt-6 grid gap-4">
        {topics.map((m) => (
          <li key={m.topic_id}>
            <button
              type="button"
              disabled={start.isPending}
              onClick={() => begin(ai ? plain(m.title) : m.topic_id)}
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
