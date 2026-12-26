import { Link } from 'react-router-dom'
import { ArrowLeft, MessageSquareHeart } from 'lucide-react'
import { R } from '@/components/common/Furigana'
import { Hanamaru } from '@/components/common/Hanamaru'
import { Empty, Loading } from '@/components/common/States'
import { Button } from '@/components/ui/button'
import { useMissions, useStudentAttempts } from '@/hooks/queries'
import { useSession } from '@/store/session'

export default function Notebook() {
  const studentId = useSession((s) => s.studentId)
  const { data: missions } = useMissions()
  const { data: attempts } = useStudentAttempts(studentId)
  if (!missions || !attempts) return <Loading />
  const done = attempts.filter((a) => a.current_step === 'done' && missions.some((m) => m.id === a.mission_id))

  return (
    <div className="mx-auto max-w-3xl">
      <Button asChild variant="ghost">
        <Link to="/play">
          <ArrowLeft />
          もどる
        </Link>
      </Button>
      <h1 className="mt-2 font-round text-3xl font-extrabold leading-relaxed">
        <R>{'{見|み}ぬきノート'}</R>
      </h1>
      <p className="leading-loose">
        <R>{'{自分|じぶん}で{書|か}いた{説明|せつめい}と、{先生|せんせい}からのコメントがたまっていくよ。'}</R>
      </p>
      <ul className="mt-6 grid gap-4">
        {done.map((a) => {
          const m = missions.find((x) => x.id === a.mission_id)!
          return (
            <li key={a.id} className="rounded-3xl border-2 border-ink/15 bg-white p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <div className="flex-1">
                  <p className="text-sm">{new Date(a.explanation!.submitted_at).toLocaleDateString('ja-JP')}</p>
                  <h2 className="font-round text-xl font-extrabold leading-loose">
                    <R>{m.title}</R>
                  </h2>
                  <p className="font-bold leading-loose text-research-deep">
                    レベル{m.stage}
                    {a.question && `：「${a.question}」`}
                  </p>
                </div>
                <Hanamaru className="w-16 shrink-0" />
              </div>
              <p className="mt-2 text-lg leading-loose">{a.explanation!.body}</p>
              {a.evaluation?.comment && (
                <div className="mt-4 flex gap-3 rounded-2xl bg-sun-soft p-4">
                  <MessageSquareHeart className="mt-1 size-5 shrink-0" />
                  <p className="leading-loose">
                    <strong className="block">
                      <R>{'{先生|せんせい}より'}</R>
                    </strong>
                    {a.evaluation.comment}
                  </p>
                </div>
              )}
            </li>
          )
        })}
      </ul>
      {done.length === 0 && <Empty title="まだなにもありません">ミッションをクリアすると、ここにきろくがのこるよ。</Empty>}
    </div>
  )
}
