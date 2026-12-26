import { BookOpen, Check, PencilLine, StickyNote } from 'lucide-react'
import { R } from '@/components/common/Furigana'
import { cn } from '@/lib/utils'
import type { Step } from '@/types/domain'

const ITEMS = [
  { id: 'doubt', label: '{疑|うたが}う', icon: StickyNote, on: 'bg-doubt text-white' },
  { id: 'research', label: '{調|しら}べる', icon: BookOpen, on: 'bg-research text-white' },
  { id: 'explain', label: '{説明|せつめい}する', icon: PencilLine, on: 'bg-explain text-white' },
] as const

export function StepBar({ step }: { step: Step }) {
  const current = step === 'done' ? 3 : ITEMS.findIndex((i) => i.id === step)
  return (
    <ol className="grid grid-cols-3 gap-1.5" aria-label="ステップ">
      {ITEMS.map((s, i) => {
        const Icon = i < current ? Check : s.icon
        return (
          <li
            key={s.id}
            aria-current={i === current ? 'step' : undefined}
            className={cn(
              'flex min-h-14 items-center justify-center gap-1.5 rounded-xl px-1 font-round font-extrabold leading-relaxed sm:gap-2 sm:text-lg',
              i <= current ? s.on : 'bg-white text-ink/60 ring-2 ring-inset ring-ink/10',
            )}
          >
            <Icon className="size-5 shrink-0" />
            <span>
              <R>{s.label}</R>
            </span>
            {i < current && <span className="sr-only">（おわった）</span>}
          </li>
        )
      })}
    </ol>
  )
}
