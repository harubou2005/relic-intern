import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Send } from 'lucide-react'
import { R } from '@/components/common/Furigana'
import { Mottomo } from '@/components/common/Mottomo'
import { Loading } from '@/components/common/States'
import { PrivacyNote } from '@/components/student/PrivacyNote'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/form-controls'
import { useAiReady, useMissions, useRepo, useStudentAttempts } from '@/hooks/queries'
import { plain } from '@/lib/furigana'
import { levelProgress } from '@/lib/levels'
import { useSession } from '@/store/session'

/** レベル2：自分で質問を作って、AIに聞く */
export default function Ask() {
  const studentId = useSession((s) => s.studentId)!
  const { data: missions } = useMissions()
  const { data: attempts } = useStudentAttempts(studentId)
  const { data: ai } = useAiReady()
  const ask = useRepo('askQuestion')
  const navigate = useNavigate()
  const [text, setText] = useState('')
  const [lost, setLost] = useState<string | null>(null)
  if (!missions || !attempts) return <Loading />
  if (!levelProgress(attempts, missions).level2) return <Navigate to="/play" replace />

  const level2 = missions.filter((m) => m.stage === 2 && !m.generated)
  const topics = level2.filter((m, i) => level2.findIndex((x) => x.topic_id === m.topic_id) === i)
  const open = attempts.find((a) => a.question && a.current_step !== 'done')

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    try {
      const { attempt, message } = await ask.mutateAsync([studentId, text.trim()])
      if (attempt) navigate(`/play/${attempt.mission_id}`)
      else setLost(message)
    } catch {
      // 失敗は useRepo が知らせる。書いた質問は残しておく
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
      <p className="mt-2 font-round text-lg font-extrabold text-research-deep">レベル2</p>
      <h1 className="font-round text-3xl font-extrabold leading-relaxed">
        <R>{'{自分|じぶん}で{質問|しつもん}を{作|つく}ろう'}</R>
      </h1>
      <p className="text-lg leading-loose">
        <R>{'モットモの{答|こた}えは、{正|ただ}しいこともあれば、まちがっていることもあるよ。{自分|じぶん}でたしかめよう。'}</R>
      </p>

      {open && (
        <Button asChild variant="paper" className="mt-4 h-auto">
          <Link to={`/play/${open.mission_id}`}>
            <span className="leading-loose">
              <R>{`{続|つづ}きから：「${open.question}」`}</R>
            </span>
            <ArrowRight />
          </Link>
        </Button>
      )}

      <form onSubmit={onSubmit} className="mt-6 rounded-3xl border-4 border-ink bg-white p-5 sm:p-7">
        <label htmlFor="question" className="font-round text-xl font-extrabold leading-loose">
          <R>{'モットモに{聞|き}きたいことは？'}</R>
        </label>
        <Textarea
          id="question"
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            setLost(null)
          }}
          maxLength={80}
          aria-describedby="question-help"
          className="mt-2 border-2 text-lg"
        />
        <PrivacyNote />
        <div id="question-help" aria-live="polite">
          {lost && (
            <p className="mt-2 rounded-xl bg-doubt-soft px-4 py-3 font-bold leading-loose text-doubt-deep">
              <R>{lost}</R>
            </p>
          )}
        </div>
        <p className="mt-4 font-bold leading-loose">
          <R>
            {ai === false
              ? 'おためし{版|ばん}で{答|こた}えられる{質問|しつもん}（{近|ちか}い{質問|しつもん}でもいいよ）'
              : '{質問|しつもん}の{例|れい}（{自分|じぶん}で{書|か}きかえてもいいよ）'}
          </R>
        </p>
        <div className="mt-1 flex flex-wrap gap-2">
          {topics.map((m) => (
            <Button
              key={m.topic_id}
              variant="paper"
              onClick={() => {
                setText(plain(m.question))
                setLost(null)
              }}
            >
              <span>
                <R>{m.question}</R>
              </span>
            </Button>
          ))}
        </div>
        <div className="mt-6 flex items-end justify-between gap-4">
          <Mottomo mood={lost ? 'caught' : 'sure'} className="w-16 shrink-0 sm:w-28" />
          <Button type="submit" variant="ink" size="xl" className="whitespace-nowrap max-sm:px-4" disabled={text.trim().length < 3 || ask.isPending}>
            <Send />
            <span>
              <R>{ask.isPending ? '{考|かんが}えています…' : 'モットモに{聞|き}く'}</R>
            </span>
          </Button>
        </div>
      </form>
    </div>
  )
}
