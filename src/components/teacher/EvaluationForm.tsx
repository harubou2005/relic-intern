import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Label, Textarea } from '@/components/ui/form-controls'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useRepo } from '@/hooks/queries'
import { cn } from '@/lib/utils'
import type { Attempt, Grade } from '@/types/domain'

const GRADES: Record<Grade, string> = {
  A: '複数の資料をくらべ、根拠を示して自分の言葉で説明している',
  B: '資料で確かめた事実をもとに説明している',
  C: '根拠が示されていない。もう一度資料にもどる支援が必要',
}

export function EvaluationForm({ attempt }: { attempt: Attempt }) {
  const [grade, setGrade] = useState<Grade | null>(attempt.evaluation?.grade ?? null)
  const [comment, setComment] = useState(attempt.evaluation?.comment ?? '')
  const save = useRepo('saveEvaluation')
  const id = `g-${attempt.id}`

  return (
    <div className="rounded-xl bg-secondary p-4 sm:p-5">
      <h3 id={id} className="font-bold">
        観点別評価「思考・判断・表現」
      </h3>
      <ToggleGroup type="single" aria-labelledby={id} value={grade ?? ''} onValueChange={(v) => setGrade((v || null) as Grade | null)} className="mt-3">
        {(Object.keys(GRADES) as Grade[]).map((g) => (
          <ToggleGroupItem key={g} value={g} className="min-w-16 text-lg">
            {g}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <ul className="mt-3 grid gap-1 text-sm">
        {(Object.keys(GRADES) as Grade[]).map((g) => (
          <li key={g} className={cn(grade === g ? 'font-bold' : 'text-muted-foreground')}>
            {g}：{GRADES[g]}
          </li>
        ))}
      </ul>
      <Label htmlFor={`c-${attempt.id}`} className="mt-4 block">
        児童へのコメント（見ぬきノートに表示されます）
      </Label>
      <Textarea id={`c-${attempt.id}`} value={comment} maxLength={200} onChange={(e) => setComment(e.target.value)} className="mt-1.5" />
      <Button
        className="mt-3"
        disabled={save.isPending || (!grade && !comment.trim())}
        onClick={() => save.mutate([attempt.id, { grade, comment: comment.trim() }], { onSuccess: () => toast.success('評価を保存しました') })}
      >
        評価を保存
      </Button>
    </div>
  )
}
