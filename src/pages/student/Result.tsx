import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { Check, RotateCcw, Star, X } from 'lucide-react'
import { R } from '@/components/common/Furigana'
import { Hanamaru } from '@/components/common/Hanamaru'
import { Mottomo } from '@/components/common/Mottomo'
import { Loading } from '@/components/common/States'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useAnswerKeys, useMissions, useRepo, useStudentAttempts } from '@/hooks/queries'
import { levelProgress } from '@/lib/levels'
import { errorIds, foundErrors, stars } from '@/lib/scoring'
import { cn } from '@/lib/utils'
import { useSession } from '@/store/session'

const ADVICE = {
  doubt: [
    '「まったく」「ぜったい」のような{言|い}い{切|き}りに{注目|ちゅうもく}してみよう',
    'おしい！ {読|よ}み{返|かえ}すと、まだあやしい{文|ぶん}があるかも',
    'あやしいところをしぼって、ぜんぶ{見|み}ぬけたね',
  ],
  research: [
    '{公式|こうしき}サイトや{図|ず}かんと{読|よ}みくらべてみよう',
    'あと{少|すこ}し！ だれが{書|か}いた{資料|しりょう}かも{見|み}てみよう',
    '{信|しん}じられる{資料|しりょう}で、しっかりたしかめたね',
  ],
  explain: [
    '「どこが・{何|なに}で・{本当|ほんとう}は」を{入|い}れてみよう',
    '3つのポイントのうち、2つが{書|か}けたね',
    '{理由|りゆう}がよく{伝|つた}わる{説明|せつめい}だね',
  ],
}
const POWERS = [
  { id: 'doubt', name: '{疑|うたが}う{力|ちから}', cls: 'bg-doubt-soft text-doubt-deep' },
  { id: 'research', name: '{調|しら}べる{力|ちから}', cls: 'bg-research-soft text-research-deep' },
  { id: 'explain', name: '{説明|せつめい}する{力|ちから}', cls: 'bg-explain-soft text-explain-deep' },
] as const

export default function Result() {
  const { missionId } = useParams()
  const navigate = useNavigate()
  const studentId = useSession((s) => s.studentId)
  const { data: missions } = useMissions()
  const { data: attempts } = useStudentAttempts(studentId)
  const attempt = attempts?.find((a) => a.mission_id === missionId && a.current_step === 'done')
  const { data: keys } = useAnswerKeys(!!attempt)
  const retry = useRepo('retryAttempt')

  if (attempts && !attempt) return <Navigate to={`/play/${missionId}`} replace />
  const mission = missions?.find((m) => m.id === missionId)
  const key = keys?.find((k) => k.mission_id === missionId)
  if (!attempt || !mission || !key) return <Loading />

  const total = errorIds(key).length
  const found = foundErrors(attempt, key)
  const score = stars(attempt, key)
  const progress = levelProgress(attempts!, missions!)
  const next =
    mission.stage === 1 && progress.level2
      ? { to: '/play/ask', text: 'レベル2にちょうせん' }
      : mission.stage === 2 && progress.level3
        ? { to: '/play/chat', text: 'レベル3にちょうせん' }
        : { to: '/play', text: 'ミッションえらびへ' }

  return (
    <div className="mx-auto max-w-4xl">
      <section className="relative rounded-3xl border-4 border-ink bg-white p-6 text-center sm:p-8">
        <div className="flex items-center justify-center gap-2 sm:gap-8">
          <Mottomo mood={total === 0 ? 'happy' : found ? 'caught' : 'sure'} className="w-28 sm:w-40" />
          <Hanamaru animate className="w-32 sm:w-44" />
        </div>
        <h1 className="mt-3 font-round text-3xl font-extrabold leading-relaxed sm:text-4xl sm:leading-relaxed">
          <R>
            {total === 0
              ? 'モットモの{答|こた}えは、ぜんぶ{正|ただ}しかった！'
              : found === total
                ? (total === 1 ? 'まちがいを{見|み}ぬいた！' : `まちがいを${total}つとも{見|み}ぬいた！`)
                : found
                  ? `まちがいを${total}つのうち${found}つ{見|み}ぬいた！`
                  : 'さいごまでやりきったね！'}
          </R>
        </h1>
        {total === 0 && (
          <p className="mt-1 text-lg leading-loose">
            <R>
              {
                'AIがいつもまちがえるわけではないよ。{正|ただ}しいとたしかめられたのも、{大事|だいじ}な{発見|はっけん}だね。'
              }
            </R>
          </p>
        )}
        {!found && total > 0 && (
          <p className="mt-1 text-lg leading-loose">
            <R>
              {
                '{今回|こんかい}のまちがいは、とても{本当|ほんとう}らしかったね。{下|した}で{答|こた}え{合|あ}わせをしよう。'
              }
            </R>
          </p>
        )}
        <dl className="mt-6 grid gap-3 text-left sm:grid-cols-3">
          {POWERS.map((p) => (
            <div key={p.id} className={cn('rounded-2xl p-4', p.cls)}>
              <dt className="font-round text-lg font-extrabold leading-loose">
                <R>{p.name}</R>
              </dt>
              <dd>
                <span className="flex gap-1" role="img" aria-label={`3つのうち${score[p.id]}つ`}>
                  {[1, 2, 3].map((n) => (
                    <Star
                      key={n}
                      className={cn('size-7 text-ink', n <= score[p.id] ? 'fill-sun' : 'fill-white opacity-30')}
                    />
                  ))}
                </span>
                <span className="mt-2 block text-ink leading-loose">
                  <R>
                    {p.id === 'doubt' && total === 0
                      ? 'たしかめたいところを、{自分|じぶん}でえらべたね'
                      : ADVICE[p.id][score[p.id] - 1]}
                  </R>
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-10">
        <h2 className="font-round text-2xl font-extrabold leading-relaxed">
          <R>{'{答|こた}え{合|あ}わせ'}</R>
        </h2>
        <ul className="mt-4 grid gap-3">
          {attempt.question && (
            <li className="ml-auto rounded-3xl rounded-br-none bg-research px-5 py-3 text-lg font-bold leading-loose text-white">
              {attempt.question}
            </li>
          )}
          {mission.segments.map((s) => {
            const ans = key.segments.find((x) => x.segment_id === s.id)!
            const doubted = attempt.doubts.some((d) => d.segment_id === s.id)
            return (
              <li
                key={s.id}
                className={cn(
                  'rounded-2xl border-2 bg-white p-4 sm:p-5',
                  ans.is_error ? 'border-doubt' : 'border-ink/10',
                )}
              >
                <div className="flex flex-wrap gap-2">
                  {ans.is_error ? (
                    <Badge variant="doubt" className="text-sm">
                      <X />
                      まちがい
                    </Badge>
                  ) : (
                    <Badge variant="explain" className="text-sm">
                      <Check />
                      <span>
                        <R>{'{正|ただ}しい'}</R>
                      </span>
                    </Badge>
                  )}
                  {doubted && (
                    <Badge variant="sun" className="text-sm">
                      <span>
                        <R>{ans.is_error ? '{見|み}ぬいた！' : '{疑|うたが}ってたしかめた'}</R>
                      </span>
                    </Badge>
                  )}
                </div>
                <p className="mt-2 text-lg font-bold leading-loose">
                  <R>{s.text}</R>
                </p>
                <p className="mt-1 leading-loose">
                  <R>{ans.explanation}</R>
                </p>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="font-round text-2xl font-extrabold leading-relaxed">
          <R>{'{資料|しりょう}はどうだった？'}</R>
        </h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {mission.sources.map((s) => {
            const a = key.sources.find((x) => x.source_id === s.id)!
            return (
              <li key={s.id} className="rounded-2xl border-2 border-ink/10 bg-white p-4">
                <Badge variant={a.is_reliable ? 'research' : 'secondary'} className="text-sm">
                  <span>
                    <R>{a.is_reliable ? '{信|しん}じやすい' : '{注意|ちゅうい}がいる'}</R>
                  </span>
                </Badge>
                <p className="mt-1 font-bold leading-loose">
                  <R>{s.title}</R>
                </p>
                <p className="leading-loose">
                  <R>{a.note}</R>
                </p>
              </li>
            )
          })}
        </ul>
      </section>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:justify-center">
        {mission.stage === 1 ? (
          <Button
            variant="paper"
            size="xl"
            disabled={retry.isPending}
            onClick={() => retry.mutate([attempt.id], { onSuccess: () => navigate(`/play/${mission.id}`) })}
          >
            <RotateCcw />
            <span>
              <R>{'もう{一回|いっかい}やる'}</R>
            </span>
          </Button>
        ) : (
          <Button asChild variant="paper" size="xl">
            <Link to={mission.stage === 2 ? '/play/ask' : '/play/chat'}>
              <span>
                <R>{mission.stage === 2 ? 'ほかの{質問|しつもん}をする' : 'ほかの{話題|わだい}で{話|はな}す'}</R>
              </span>
            </Link>
          </Button>
        )}
        <Button asChild variant="ink" size="xl">
          <Link to={next.to}>
            <span>
              <R>{next.text}</R>
            </span>
          </Link>
        </Button>
      </div>
    </div>
  )
}
