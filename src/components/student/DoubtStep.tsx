import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { R } from '@/components/common/Furigana'
import { Mottomo } from '@/components/common/Mottomo'
import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useRepo } from '@/hooks/queries'
import { REASONS } from '@/lib/labels'
import { cn } from '@/lib/utils'
import type { Attempt, Doubt, DoubtReason, Mission } from '@/types/domain'

type Draft = Omit<Doubt, 'reason'> & { reason: DoubtReason | null }

export function DoubtStep({ mission, attempt }: { mission: Mission; attempt: Attempt }) {
  const [drafts, setDrafts] = useState<Draft[]>(attempt.doubts)
  const save = useRepo('saveDoubts')
  const setStep = useRepo('setStep')
  const missing = drafts.filter((d) => !d.reason).length
  const ready = drafts.length > 0 && missing === 0

  /** 理由まで選べたふせんだけを保存する（先生の画面にすぐ反映される） */
  function update(next: Draft[]) {
    setDrafts(next)
    save.mutate([attempt.id, next.filter((d): d is Doubt => d.reason !== null)])
  }
  const toggle = (id: string) =>
    update(
      drafts.some((d) => d.segment_id === id)
        ? drafts.filter((d) => d.segment_id !== id)
        : [...drafts, { segment_id: id, reason: null, verdict: null, evidence_source_id: null }],
    )

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex justify-end">
        <p className="rounded-3xl rounded-br-none bg-research px-5 py-3 text-lg font-bold leading-loose text-white">
          <R>{mission.question}</R>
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
          <R>{'「ホント？」と{思|おも}う{文|ぶん}をタップしよう'}</R>
        </h2>
        <ul className="grid gap-2">
          {mission.segments.map((s) => {
            const d = drafts.find((x) => x.segment_id === s.id)
            return (
              <li key={s.id} className={cn('relative rounded-2xl', d && 'bg-doubt-soft')}>
                <button
                  type="button"
                  aria-pressed={!!d}
                  onClick={() => toggle(s.id)}
                  className={cn(
                    'w-full rounded-2xl border-2 px-4 py-3 text-left text-lg leading-loose transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-research sm:text-xl sm:leading-loose',
                    d ? 'border-doubt pr-24' : 'border-ink/10 hover:bg-sun-soft',
                  )}
                >
                  <R>{s.text}</R>
                </button>
                {d && (
                  <>
                    <span className="pointer-events-none absolute -top-2 right-2 animate-stick bg-doubt px-2.5 py-1.5 font-round font-extrabold text-white shadow">
                      ホント？
                    </span>
                    <div className="p-3 pt-2 sm:px-4">
                      <p id={`why-${s.id}`} className="mb-2 font-bold leading-loose text-doubt-deep">
                        <R>{'どうしてそう{思|おも}った？'}</R>
                      </p>
                      <ToggleGroup
                        type="single"
                        aria-labelledby={`why-${s.id}`}
                        value={d.reason ?? ''}
                        onValueChange={(v) =>
                          v &&
                          update(drafts.map((x) => (x.segment_id === s.id ? { ...x, reason: v as DoubtReason } : x)))
                        }
                      >
                        {(Object.keys(REASONS) as DoubtReason[]).map((r) => (
                          <ToggleGroupItem key={r} value={r}>
                            <span>
                              <R>{REASONS[r]}</R>
                            </span>
                          </ToggleGroupItem>
                        ))}
                      </ToggleGroup>
                    </div>
                  </>
                )}
              </li>
            )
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
          disabled={!ready || save.isPending || setStep.isPending}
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
