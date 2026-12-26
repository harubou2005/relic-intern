import type { ReactNode } from 'react'
import { Check, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { plain } from '@/lib/furigana'
import { REASONS, SELF_CHECKS, SOURCE_KINDS, VERDICTS } from '@/lib/labels'
import { errorIds } from '@/lib/scoring'
import type { AnswerKey, Attempt, Mission, SelfCheck } from '@/types/domain'

const Block = ({ color, title, children }: { color: string; title: string; children: ReactNode }) => (
  <section>
    <h3 className="flex items-center gap-2 font-bold">
      <span className={`size-3 rounded-sm ${color}`} aria-hidden />
      {title}
    </h3>
    <div className="mt-2">{children}</div>
  </section>
)
const None = () => <p className="text-sm text-muted-foreground">まだ記録がありません</p>

/** 児童1人の思考プロセス（どこを疑い → 何で調べ → どう説明したか） */
export function ProcessView({ attempt, mission, answer }: { attempt: Attempt; mission: Mission; answer: AnswerKey }) {
  const errs = errorIds(answer)
  const missed = mission.segments.filter((s) => errs.includes(s.id) && !attempt.doubts.some((d) => d.segment_id === s.id))
  const evidence = new Set(attempt.doubts.map((d) => d.evidence_source_id))

  return (
    <div className="grid gap-6">
      {attempt.chat.length > 0 && (
        <details className="rounded-lg border p-3">
          <summary className="cursor-pointer font-bold">AIとの会話を見る</summary>
          <dl className="mt-3 grid gap-3">
            {attempt.chat.map((c) => (
              <div key={c.segment_id}>
                <dt className="font-bold">児童：{c.text}</dt>
                <dd className="mt-0.5 leading-relaxed">AI：{plain(mission.segments.find((s) => s.id === c.segment_id)!.text)}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
      <Block color="bg-doubt" title="どこを疑ったか">
        {attempt.doubts.length === 0 && <None />}
        <ul className="grid gap-2">
          {attempt.doubts.map((d) => {
            const isError = errs.includes(d.segment_id)
            return (
              <li key={d.segment_id} className="rounded-lg border p-3">
                <p className="leading-relaxed">{plain(mission.segments.find((s) => s.id === d.segment_id)!.text)}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                  <Badge variant={isError ? 'doubt' : 'secondary'}>
                    {isError ? <X /> : <Check />}
                    {isError ? 'AIのまちがい' : '正しい文'}
                  </Badge>
                  <span>理由：{plain(REASONS[d.reason])}</span>
                  {d.verdict && <span>判定：{plain(VERDICTS[d.verdict])}</span>}
                </div>
              </li>
            )
          })}
        </ul>
        {attempt.current_step === 'done' && missed.length > 0 && (
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            見のがした文：{missed.map((s) => plain(s.text)).join(' ／ ')}
          </p>
        )}
      </Block>

      <Block color="bg-research" title="何で調べたか">
        {attempt.source_views.length === 0 && <None />}
        <ul className="grid gap-2">
          {attempt.source_views.map((v) => {
            const s = mission.sources.find((x) => x.id === v.source_id)!
            const ok = answer.sources.find((x) => x.source_id === s.id)!.is_reliable
            return (
              <li key={s.id} className="flex flex-wrap items-center gap-2 rounded-lg border p-3 text-sm">
                <span className="mr-auto font-bold">{plain(s.title)}</span>
                <span className="text-muted-foreground">{plain(SOURCE_KINDS[s.kind])}</span>
                {!ok && <Badge variant="secondary">注意がいる資料</Badge>}
                {evidence.has(s.id) && <Badge variant="research">証拠にした</Badge>}
              </li>
            )
          })}
        </ul>
      </Block>

      <Block color="bg-explain" title="どう説明したか">
        {attempt.explanation ? (
          <>
            <p className="whitespace-pre-line rounded-lg bg-explain-soft p-4 text-lg leading-relaxed">{attempt.explanation.body}</p>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm" aria-label="児童の自己チェック">
              {(Object.keys(SELF_CHECKS) as SelfCheck[]).map((k) => {
                const on = attempt.explanation!.self_checks.includes(k)
                return (
                  <li key={k} className={on ? 'flex items-center gap-1' : 'flex items-center gap-1 text-muted-foreground'}>
                    {on ? <Check className="size-4 text-explain" /> : <X className="size-4" />}
                    {plain(SELF_CHECKS[k])}
                    <span className="sr-only">{on ? '：チェックあり' : '：チェックなし'}</span>
                  </li>
                )
              })}
            </ul>
          </>
        ) : (
          <None />
        )}
      </Block>
    </div>
  )
}
