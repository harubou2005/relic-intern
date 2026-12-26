import { useState } from 'react'
import { R } from '@/components/common/Furigana'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useRepo } from '@/hooks/queries'
import { REASONS } from '@/lib/labels'
import { cn } from '@/lib/utils'
import type { Attempt, Doubt, DoubtReason, MissionSegment } from '@/types/domain'

type Draft = Omit<Doubt, 'reason'> & { reason: DoubtReason | null }

/** ふせんの下書き。理由まで選べたものだけを保存する（先生の画面にすぐ反映される） */
export function useDoubtDrafts(attempt: Attempt) {
  const [drafts, setDrafts] = useState<Draft[]>(attempt.doubts)
  const save = useRepo('saveDoubts')
  function update(next: Draft[]) {
    setDrafts(next)
    save.mutate([attempt.id, next.filter((d): d is Doubt => d.reason !== null)])
  }
  const missing = drafts.filter((d) => !d.reason).length
  return {
    drafts,
    missing,
    ready: drafts.length > 0 && missing === 0,
    saving: save.isPending,
    toggle: (id: string) =>
      update(
        drafts.some((d) => d.segment_id === id)
          ? drafts.filter((d) => d.segment_id !== id)
          : [...drafts, { segment_id: id, reason: null, verdict: null, evidence_source_id: null }],
      ),
    setReason: (id: string, reason: DoubtReason) =>
      update(drafts.map((d) => (d.segment_id === id ? { ...d, reason } : d))),
  }
}

/** AIの1文。タップすると「ホント？」ふせんがつき、理由を選べる */
export function DoubtCard({
  segment: s,
  draft: d,
  onToggle,
  onReason,
}: {
  segment: MissionSegment
  draft?: Draft
  onToggle: () => void
  onReason: (r: DoubtReason) => void
}) {
  return (
    <li className={cn('relative rounded-2xl', d && 'bg-doubt-soft')}>
      <button
        type="button"
        aria-pressed={!!d}
        onClick={onToggle}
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
              onValueChange={(v) => v && onReason(v as DoubtReason)}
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
}
