import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Book, Check, ExternalLink, Landmark, MessageCircle, UserRound } from 'lucide-react'
import { R } from '@/components/common/Furigana'
import { Mottomo } from '@/components/common/Mottomo'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useRepo } from '@/hooks/queries'
import { SOURCE_KINDS, VERDICTS } from '@/lib/labels'
import { cn } from '@/lib/utils'
import type { Attempt, Doubt, Mission, MissionSource, SourceKind, Verdict } from '@/types/domain'

const ICONS: Record<SourceKind, typeof Book> = { official: Landmark, book: Book, blog: UserRound, sns: MessageCircle }

export function ResearchStep({ mission, attempt }: { mission: Mission; attempt: Attempt }) {
  const [open, setOpen] = useState<MissionSource | null>(null)
  const [doubts, setDoubts] = useState<Doubt[]>(attempt.doubts)
  const save = useRepo('saveDoubts')
  const view = useRepo('recordSourceView')
  const setStep = useRepo('setStep')

  const prepare = useRepo('prepareSources')
  const { mutate: prepareSources } = prepare
  const empty = mission.sources.length === 0
  useEffect(() => {
    if (empty) prepareSources([attempt.id])
  }, [empty, attempt.id, prepareSources])

  const seen = new Set(attempt.source_views.map((v) => v.source_id))
  const read = mission.sources.filter((s) => seen.has(s.id))
  const left = doubts.filter((d) => !d.verdict || !d.evidence_source_id).length

  function patch(id: string, p: Partial<Doubt>) {
    const next = doubts.map((d) => (d.segment_id === id ? { ...d, ...p } : d))
    setDoubts(next)
    save.mutate([attempt.id, next])
  }

  if (empty) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border-2 border-ink/15 bg-white p-8 text-center" aria-live="polite">
        <Mottomo mood="happy" className="mx-auto w-28" />
        <p className="mt-4 font-round text-xl font-extrabold leading-loose">
          <R>
            {prepare.isError
              ? '{資料|しりょう}を{集|あつ}められませんでした'
              : 'インターネットで{資料|しりょう}を{集|あつ}めています…'}
          </R>
        </p>
        {prepare.isError ? (
          <Button variant="research" size="xl" className="mt-4" onClick={() => prepareSources([attempt.id])}>
            <span>
              <R>{'もう{一度|いちど}{集|あつ}める'}</R>
            </span>
          </Button>
        ) : (
          <p className="leading-loose">
            <R>{'1{分|ぷん}くらいかかることがあるよ。どこをたしかめたいか、{考|かんが}えておこう。'}</R>
          </p>
        )}
      </div>
    )
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[5fr_7fr]">
      <section>
        <h2 className="font-round text-xl font-extrabold leading-loose">
          <R>{'しらべる{本|ほん}だな'}</R>
        </h2>
        <p className="leading-loose">
          <R>{'{資料|しりょう}をひらいて{読|よ}もう。だれが{書|か}いたものかな？'}</R>
        </p>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          {mission.sources.map((s) => {
            const Icon = ICONS[s.kind]
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(s)
                    view.mutate([attempt.id, s.id])
                  }}
                  className="flex h-full w-full items-center gap-3 rounded-2xl border-2 border-b-[6px] border-research/30 bg-white p-4 text-left transition-colors hover:bg-research-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-research"
                >
                  <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-research-soft text-research-deep">
                    <Icon className="size-6" />
                  </span>
                  <span className="flex-1">
                    <span className="block text-sm leading-relaxed text-ink/75">
                      <R>{SOURCE_KINDS[s.kind]}</R>
                    </span>
                    <span className="block font-bold leading-loose">
                      <R>{s.title}</R>
                    </span>
                  </span>
                  {seen.has(s.id) && (
                    <span className="flex shrink-0 items-center gap-1 text-sm font-bold text-research-deep">
                      <Check className="size-4" />
                      <R>{'{読|よ}んだ'}</R>
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      <section>
        <h2 className="font-round text-xl font-extrabold leading-loose">
          <R>{'ふせんをたしかめよう'}</R>
        </h2>
        <p className="leading-loose">
          <R>{'{調|しら}べた{結果|けっか}と、その{証拠|しょうこ}になった{資料|しりょう}をえらぼう。'}</R>
        </p>
        <ul className="mt-3 grid gap-4">
          {doubts.map((d) => {
            const complete = d.verdict && d.evidence_source_id
            return (
              <li
                key={d.segment_id}
                className={cn('rounded-3xl border-2 bg-white p-4 sm:p-5', complete ? 'border-research' : 'border-ink/15')}
              >
                <p className="border-l-4 border-doubt pl-3 text-lg font-bold leading-loose">
                  <R>{mission.segments.find((s) => s.id === d.segment_id)!.text}</R>
                </p>
                {read.length === 0 ? (
                  <p className="mt-3 rounded-xl bg-research-soft px-4 py-3 leading-loose text-research-deep">
                    <R>{'まず、{本|ほん}だなの{資料|しりょう}を{読|よ}んでみよう。'}</R>
                  </p>
                ) : (
                  <div className="mt-3 grid gap-4">
                    <div>
                      <p id={`v-${d.segment_id}`} className="mb-1.5 font-bold leading-loose">
                        <R>{'{調|しら}べた{結果|けっか}は？'}</R>
                      </p>
                      <ToggleGroup
                        type="single"
                        aria-labelledby={`v-${d.segment_id}`}
                        value={d.verdict ?? ''}
                        onValueChange={(v) => v && patch(d.segment_id, { verdict: v as Verdict })}
                      >
                        {(Object.keys(VERDICTS) as Verdict[]).map((v) => (
                          <ToggleGroupItem key={v} value={v} className="flex-1 whitespace-nowrap px-2">
                            <span>
                              <R>{VERDICTS[v]}</R>
                            </span>
                          </ToggleGroupItem>
                        ))}
                      </ToggleGroup>
                    </div>
                    <div>
                      <p id={`e-${d.segment_id}`} className="mb-1.5 font-bold leading-loose">
                        <R>{'{証拠|しょうこ}になった{資料|しりょう}は？'}</R>
                      </p>
                      <ToggleGroup
                        type="single"
                        aria-labelledby={`e-${d.segment_id}`}
                        value={d.evidence_source_id ?? ''}
                        onValueChange={(v) => v && patch(d.segment_id, { evidence_source_id: v })}
                      >
                        {read.map((s) => (
                          <ToggleGroupItem key={s.id} value={s.id} className="text-left">
                            <span>
                              <R>{s.title}</R>
                            </span>
                          </ToggleGroupItem>
                        ))}
                      </ToggleGroup>
                    </div>
                  </div>
                )}
              </li>
            )
          })}
        </ul>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Button variant="ghost" onClick={() => setStep.mutate([attempt.id, 'doubt'])}>
            <ArrowLeft />
            ふせんをはりなおす
          </Button>
          <Button
            variant="research"
            size="xl"
            disabled={left > 0 || save.isPending || setStep.isPending}
            onClick={() => setStep.mutate([attempt.id, 'explain'])}
          >
            <span>
              {left > 0 ? <R>{`あと${left}つ たしかめよう`}</R> : <R>{'{説明|せつめい}を{書|か}く'}</R>}
            </span>
            <ArrowRight />
          </Button>
        </div>
      </section>

      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        {open && (
          <DialogContent>
            <DialogHeader>
              <DialogDescription className="leading-relaxed">
                <R>{SOURCE_KINDS[open.kind]}</R>
              </DialogDescription>
              <DialogTitle className="font-round leading-relaxed">
                <R>{open.title}</R>
              </DialogTitle>
            </DialogHeader>
            <p className="whitespace-pre-line rounded-xl bg-paper p-5 text-lg leading-loose">
              <R>{open.body}</R>
            </p>
            <p className="font-bold leading-loose">
              <R>{'{考|かんが}えてみよう：これは、だれが、いつ{書|か}いたもの？'}</R>
            </p>
            {open.url ? (
              <a
                href={open.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 font-bold text-research-deep underline underline-offset-4"
              >
                <ExternalLink className="size-4 shrink-0" />
                <span>
                  <R>{'もとのページを{見|み}る'}</R>（{new URL(open.url).hostname}）
                </span>
              </a>
            ) : (
              <p className="text-sm leading-relaxed">
                {mission.generated ? '練習用に作った投稿の例です。もとのページはありません。' : '授業用に要点をまとめた資料です。'}
              </p>
            )}
            <DialogClose asChild>
              <Button variant="research" size="xl">
                <span>
                  <R>{'{読|よ}んだ'}</R>
                </span>
              </Button>
            </DialogClose>
          </DialogContent>
        )}
      </Dialog>
    </div>
  )
}
