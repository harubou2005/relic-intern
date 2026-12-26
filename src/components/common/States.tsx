import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Mottomo } from './Mottomo'

export const Loading = () => (
  <div className="grid min-h-60 place-items-center" role="status">
    <Loader2 className="size-8 animate-spin text-muted-foreground" />
    <span className="sr-only">読み込み中</span>
  </div>
)

export const Empty = ({ title, children }: { title: string; children?: ReactNode }) => (
  <div className="rounded-xl border border-dashed border-input bg-white px-6 py-10 text-center">
    <p className="font-bold">{title}</p>
    {children && <div className="mt-2 text-sm leading-relaxed text-muted-foreground">{children}</div>}
  </div>
)

export function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-notebook p-6 text-center">
      <div>
        <Mottomo mood="caught" className="mx-auto size-32" />
        <h1 className="mt-4 font-round text-2xl font-extrabold">ページが見つかりません</h1>
        <p className="mt-2">アドレスがまちがっているか、なくなったページです。</p>
        <Button asChild variant="ink" size="xl" className="mt-6">
          <Link to="/">さいしょの画面へ</Link>
        </Button>
      </div>
    </main>
  )
}
