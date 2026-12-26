import { ArrowRight } from 'lucide-react'
import { R } from '@/components/common/Furigana'
import { Mottomo } from '@/components/common/Mottomo'
import { Button } from '@/components/ui/button'
import { useRepo } from '@/hooks/queries'
import type { Attempt, Mission } from '@/types/domain'
import { DoubtCard, useDoubtDrafts } from './DoubtCard'

export function DoubtStep({ mission, attempt }: { mission: Mission; attempt: Attempt }) {
  const { drafts, missing, ready, saving, toggle, setReason } = useDoubtDrafts(attempt)
  const setStep = useRepo('setStep')

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex justify-end">
        <p className="rounded-3xl rounded-br-none bg-research px-5 py-3 text-lg font-bold leading-loose text-white">
          <R>{attempt.question ?? mission.question}</R>
        </p>
      </div>

      <div className="mt-3 flex items-end gap-3">
        <Mottomo mood="sure" className="w-20 shrink-0 sm:w-28" />
        <p className="mb-3 text-lg font-bold leading-loose">
          <R>{'おまかせください！ これが{答|こた}えです。'}</R>
        </p>
      </div>

      <div className="rounded-3xl rounded-tl-none border-4 border-ink bg-white p-3 sm:p-5">
        <h2 className="px-2 pb-2 font-round text-lg font-extrabold leading-loose">
          <R>
            {mission.stage === 2
              ? '「ホント？」と{思|おも}う{文|ぶん}や、たしかめたい{文|ぶん}をタップしよう'
              : '「ホント？」と{思|おも}う{文|ぶん}をタップしよう'}
          </R>
        </h2>
        {mission.stage === 2 && (
          <p className="px-2 pb-3 leading-loose">
            <R>{'まちがいがあるかもしれないし、ぜんぶ{正|ただ}しいかもしれないよ。'}</R>
          </p>
        )}
        <ul className="grid gap-2">
          {mission.segments.map((s) => {
            const d = drafts.find((x) => x.segment_id === s.id)
            return <DoubtCard key={s.id} segment={s} draft={d} onToggle={() => toggle(s.id)} onReason={(r) => setReason(s.id, r)} />
          })}
        </ul>
      </div>

      <div className="mt-5 flex flex-col items-center gap-2 sm:flex-row sm:justify-between">
        <p className="font-bold leading-loose" aria-live="polite">
          {drafts.length === 0 ? (
            <R>{'ふせんを1まい{以上|いじょう}はろう'}</R>
          ) : missing ? (
            <R>{`{理由|りゆう}をえらんでね（あと${missing}つ）`}</R>
          ) : (
            <R>{`ふせん ${drafts.length}まい。{調|しら}べてたしかめよう！`}</R>
          )}
        </p>
        <Button
          variant="doubt"
          size="xl"
          disabled={!ready || saving || setStep.isPending}
          onClick={() => setStep.mutate([attempt.id, 'research'])}
          className="w-full sm:w-auto"
        >
          <span>
            <R>{'{調|しら}べに{行|い}く'}</R>
          </span>
          <ArrowRight />
        </Button>
      </div>
    </div>
  )
}
