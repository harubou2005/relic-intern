import { useState } from 'react'
import { Check, Eye, X } from 'lucide-react'
import { Loading } from '@/components/common/States'
import { StartLessonButton } from '@/components/teacher/StartLessonButton'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useTeacherData } from '@/hooks/useTeacherData'
import { plain } from '@/lib/furigana'
import { SOURCE_KINDS } from '@/lib/labels'
import type { Mission } from '@/types/domain'

const LEVEL = { 1: 'やさしい', 2: 'ふつう', 3: 'むずかしい' }

export default function Missions() {
  const d = useTeacherData()
  const [open, setOpen] = useState<Mission | null>(null)
  if (!d) return <Loading />

  return (
    <div>
      <h1 className="text-2xl font-bold">教材</h1>
      <p className="mt-1 text-muted-foreground">レベル1のクイズ教材です。どれも45分（1コマ）で進められます。レベル2・3は児童が自分で進め、「児童の記録」に残ります。</p>
      <ul className="mt-6 divide-y rounded-xl border bg-white">
        {d.missions.filter((m) => m.stage === 1).map((m) => {
          const used = d.lessons.some((l) => l.mission_id === m.id && l.status === 'finished')
          const isLive = d.live?.mission_id === m.id
          return (
            <li key={m.id} className="grid gap-4 p-5 sm:p-6 lg:grid-cols-[1fr_auto] lg:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">{m.subject}</Badge>
                  <Badge variant="outline">{LEVEL[m.level]}</Badge>
                  {isLive && <Badge variant="sun">授業中</Badge>}
                  {used && <Badge variant="explain">実施済み</Badge>}
                </div>
                <h2 className="mt-2 text-xl font-bold">{plain(m.title)}</h2>
                <p className="mt-1 leading-relaxed">ねらい：{m.aim}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => setOpen(m)}>
                  <Eye />
                  答えと解説
                </Button>
                {!isLive && <StartLessonButton mission={m} hasLive={!!d.live} />}
              </div>
            </li>
          )
        })}
      </ul>

      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        {open && (
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>{plain(open.title)}</DialogTitle>
              <DialogDescription>質問：{plain(open.question)}</DialogDescription>
            </DialogHeader>
            <h3 className="font-bold">AIの答え</h3>
            <ol className="grid gap-2">
              {open.segments.map((s) => {
                const a = d.key(open.id).segments.find((x) => x.segment_id === s.id)!
                return (
                  <li key={s.id} className="rounded-lg border p-3">
                    <Badge variant={a.is_error ? 'doubt' : 'explain'}>
                      {a.is_error ? <X /> : <Check />}
                      {a.is_error ? 'まちがい' : '正しい'}
                    </Badge>
                    <p className="mt-1 font-bold leading-relaxed">{plain(s.text)}</p>
                    <p className="mt-1 text-sm leading-relaxed">{plain(a.explanation)}</p>
                  </li>
                )
              })}
            </ol>
            <h3 className="font-bold">児童が読む資料</h3>
            <ul className="grid gap-2">
              {open.sources.map((s) => {
                const a = d.key(open.id).sources.find((x) => x.source_id === s.id)!
                return (
                  <li key={s.id} className="rounded-lg border p-3 text-sm leading-relaxed">
                    <Badge variant={a.is_reliable ? 'research' : 'secondary'}>{a.is_reliable ? '信じやすい' : '注意がいる'}</Badge>
                    <p className="mt-1 text-base font-bold">
                      {plain(s.title)}（{plain(SOURCE_KINDS[s.kind])}）
                    </p>
                    <p className="whitespace-pre-line">{plain(s.body)}</p>
                  </li>
                )
              })}
            </ul>
          </DialogContent>
        )}
      </Dialog>
    </div>
  )
}
