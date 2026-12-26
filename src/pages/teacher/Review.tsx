import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Check, ChevronDown, Maximize2, Pin, X } from 'lucide-react'
import { Empty, Loading } from '@/components/common/States'
import { Meter } from '@/components/teacher/Meter'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label, Switch } from '@/components/ui/form-controls'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useRepo } from '@/hooks/queries'
import { useStudentName, useTeacherData } from '@/hooks/useTeacherData'
import { plain } from '@/lib/furigana'
import { REASONS, SOURCE_KINDS } from '@/lib/labels'
import { cn } from '@/lib/utils'
import type { Attempt, DoubtReason } from '@/types/domain'

export default function Review() {
  const { lessonId } = useParams()
  const navigate = useNavigate()
  const d = useTeacherData()
  const name = useStudentName()
  const feature = useRepo('setFeatured')
  const [reveal, setReveal] = useState(false)
  const [openSeg, setOpenSeg] = useState<string | null>(null)
  const [big, setBig] = useState<Attempt | null>(null)
  if (!d) return <Loading />

  const lesson = lessonId ? d.lessons.find((l) => l.id === lessonId) : (d.live ?? d.lessons[0])
  if (!lesson) return <Empty title="授業の記録が見つかりません">「これまでの授業」から選び直してください。</Empty>

  const mission = d.mission(lesson.mission_id)
  const key = d.key(mission.id)
  const attempts = d.ofLesson(lesson.id)
  const joined = attempts.filter((a) => a.doubts.length > 0)
  const judged = attempts.filter((a) => a.doubts.some((x) => x.evidence_source_id))
  const explained = attempts
    .filter((a) => a.explanation)
    .sort((a, b) => Number(b.explanation!.is_featured) - Number(a.explanation!.is_featured))
  const student = (a: Attempt) => d.students.find((s) => s.id === a.student_id)!

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">みんなの考えをふり返る</h1>
          <Label htmlFor="lesson" className="sr-only">
            授業を選ぶ
          </Label>
          <select
            id="lesson"
            value={lesson.id}
            onChange={(e) => {
              setReveal(false)
              setOpenSeg(null)
              navigate(`/teacher/review/${e.target.value}`)
            }}
            className="mt-2 h-11 max-w-full rounded-lg border border-input bg-white px-3 font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {d.lessons.map((l) => (
              <option key={l.id} value={l.id}>
                {new Date(l.started_at).toLocaleDateString('ja-JP', { month: 'numeric', day: 'numeric' })}　{plain(d.mission(l.mission_id).title)}
                {l.status === 'live' ? '（授業中）' : ''}
              </option>
            ))}
          </select>
        </div>
        <div className="flex min-h-12 items-center gap-3 rounded-lg border-2 border-ink bg-white px-4">
          <Label htmlFor="reveal" className="text-base">
            答えを見せる
          </Label>
          <Switch id="reveal" checked={reveal} onCheckedChange={setReveal} />
        </div>
      </div>

      <Tabs defaultValue="doubt" className="mt-6">
        <TabsList>
          <TabsTrigger value="doubt" className="data-[state=active]:!bg-doubt data-[state=active]:!text-white">
            どこを疑った？
          </TabsTrigger>
          <TabsTrigger value="research" className="data-[state=active]:!bg-research data-[state=active]:!text-white">
            何で調べた？
          </TabsTrigger>
          <TabsTrigger value="explain" className="data-[state=active]:!bg-explain data-[state=active]:!text-white">
            どう説明した？
          </TabsTrigger>
        </TabsList>

        <TabsContent value="doubt">
          <p className="mb-3">
            AIの答えの文ごとに、ふせんをはった人数です（{joined.length}人中）。文を押すと、理由と名前が出ます。
          </p>
          <ol className="grid gap-3">
            {mission.segments.map((s) => {
              const who = joined.filter((a) => a.doubts.some((x) => x.segment_id === s.id))
              const ans = key.segments.find((x) => x.segment_id === s.id)!
              const open = openSeg === s.id
              const reasons = (Object.keys(REASONS) as DoubtReason[])
                .map((r) => ({
                  r,
                  people: who.filter((a) => a.doubts.some((x) => x.segment_id === s.id && x.reason === r)),
                }))
                .filter((x) => x.people.length)
              return (
                <li key={s.id} className={cn('overflow-hidden rounded-xl border-2 bg-white', reveal && ans.is_error ? 'border-doubt' : 'border-border')}>
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenSeg(open ? null : s.id)}
                    className="grid w-full gap-3 p-4 text-left hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:p-5 md:grid-cols-[1fr_minmax(12rem,30%)] md:items-center md:gap-8"
                  >
                    <span>
                      {reveal && (
                        <Badge variant={ans.is_error ? 'doubt' : 'explain'} className="mb-2 text-sm">
                          {ans.is_error ? <X /> : <Check />}
                          {ans.is_error ? 'まちがい' : '正しい'}
                        </Badge>
                      )}
                      <span className="block text-lg font-bold leading-relaxed sm:text-xl sm:leading-relaxed">{plain(s.text)}</span>
                    </span>
                    <span className="flex items-center gap-3">
                      <Meter value={who.length} max={joined.length} color="bg-doubt" className="h-5" />
                      <span className="w-16 shrink-0 text-right text-2xl font-bold">
                        {who.length}
                        <span className="text-base">人</span>
                      </span>
                      <ChevronDown className={cn('size-5 shrink-0 transition-transform', open && 'rotate-180')} />
                    </span>
                  </button>
                  {reveal && <p className="border-t px-5 py-3 leading-relaxed">{plain(ans.explanation)}</p>}
                  {open && (
                    <dl className="grid gap-2 border-t bg-secondary/60 px-5 py-4">
                      {reasons.map(({ r, people }) => (
                        <div key={r} className="grid gap-x-4 sm:grid-cols-[14rem_1fr]">
                          <dt className="font-bold">
                            {plain(REASONS[r])}（{people.length}人）
                          </dt>
                          <dd>{people.map((a) => name(student(a))).join('、')}</dd>
                        </div>
                      ))}
                      {!who.length && <p>ふせんをはった人はいません</p>}
                    </dl>
                  )}
                </li>
              )
            })}
          </ol>
        </TabsContent>

        <TabsContent value="research">
          <p className="mb-3">証拠に選んだ人数です（確かめ終えた{judged.length}人中）。</p>
          <ul className="grid gap-3">
            {mission.sources.map((s) => {
              const used = judged.filter((a) => a.doubts.some((x) => x.evidence_source_id === s.id)).length
              const viewed = attempts.filter((a) => a.source_views.some((v) => v.source_id === s.id)).length
              const ans = key.sources.find((x) => x.source_id === s.id)!
              return (
                <li key={s.id} className="grid gap-3 rounded-xl border-2 bg-white p-4 sm:p-5 md:grid-cols-[1fr_minmax(12rem,35%)] md:items-center md:gap-8">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {plain(SOURCE_KINDS[s.kind])}・読んだ人 {viewed}人
                    </p>
                    <p className="text-lg font-bold leading-relaxed sm:text-xl">{plain(s.title)}</p>
                    {reveal && (
                      <p className="mt-2 flex flex-wrap items-center gap-2 leading-relaxed">
                        <Badge variant={ans.is_reliable ? 'research' : 'secondary'} className="text-sm">
                          {ans.is_reliable ? '信じやすい' : '注意がいる'}
                        </Badge>
                        {plain(ans.note)}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <Meter value={used} max={judged.length} color="bg-research" className="h-5" />
                    <span className="w-16 shrink-0 text-right text-2xl font-bold">
                      {used}
                      <span className="text-base">人</span>
                    </span>
                  </div>
                </li>
              )
            })}
          </ul>
        </TabsContent>

        <TabsContent value="explain">
          {explained.length === 0 && <Empty title="まだ説明は提出されていません">提出されると、ここに自動で並びます。</Empty>}
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {explained.map((a) => {
              const on = a.explanation!.is_featured
              return (
                <li key={a.id} className={cn('flex flex-col rounded-xl border-2 bg-white p-5', on && 'border-explain')}>
                  <p className="flex items-center justify-between gap-2 font-bold">
                    {name(student(a))}
                    {on && <Badge variant="explain">取り上げる</Badge>}
                  </p>
                  <p className="mt-2 flex-1 text-lg leading-relaxed [word-break:normal]">{a.explanation!.body}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button variant="outline" onClick={() => setBig(a)}>
                      <Maximize2 />
                      大きく映す
                    </Button>
                    <Button variant="ghost" aria-pressed={on} onClick={() => feature.mutate([a.id, !on])}>
                      <Pin className={cn(on && 'fill-current')} />
                      {on ? '外す' : '取り上げる'}
                    </Button>
                  </div>
                </li>
              )
            })}
          </ul>
        </TabsContent>
      </Tabs>

      <Dialog open={!!big} onOpenChange={(o) => !o && setBig(null)}>
        {big && (
          <DialogContent className="max-w-5xl p-8 sm:p-12">
            <DialogHeader>
              <DialogTitle>{name(student(big))}の説明</DialogTitle>
              <DialogDescription>{plain(mission.title)}</DialogDescription>
            </DialogHeader>
            <p className="text-2xl font-bold leading-loose sm:text-4xl sm:leading-loose">{big.explanation!.body}</p>
          </DialogContent>
        )}
      </Dialog>
    </div>
  )
}
