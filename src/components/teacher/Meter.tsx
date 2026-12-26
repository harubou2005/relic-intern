import { cn } from '@/lib/utils'

/** 人数を表す横棒。値は必ず文字でも併記する */
export function Meter({ value, max, color = 'bg-research', className }: { value: number; max: number; color?: string; className?: string }) {
  return (
    <div className={cn('h-3 w-full overflow-hidden rounded-r bg-secondary', className)} aria-hidden>
      <div className={cn('h-full rounded-r transition-[width] duration-500', color)} style={{ width: `${max ? (value / max) * 100 : 0}%` }} />
    </div>
  )
}
