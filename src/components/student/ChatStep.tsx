import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowRight, Send } from 'lucide-react'
import { R } from '@/components/common/Furigana'
import { Mottomo } from '@/components/common/Mottomo'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/form-controls'
import { useRepo } from '@/hooks/queries'
import { plain } from '@/lib/furigana'
import type { Attempt, Mission } from '@/types/domain'
import { DoubtCard, useDoubtDrafts } from './DoubtCard'

/** レベル3：AIと会話しながら、あやしい返事にふせんをはる */
export function ChatStep({ mission, attempt }: { mission: Mission; attempt: Attempt }) {
  const { drafts, missing, ready, saving, toggle, setReason } = useDoubtDrafts(attempt)
  const send = useRepo('sendChat')
  const setStep = useRepo('setStep')
  const [text, setText] = useState('')
  const [pending, setPending] = useState<string | null>(null)
  const [lost, setLost] = useState(false)
  const end = useRef<HTMLDivElement>(null)

  const used = attempt.chat.map((c) => c.segment_id)
  const rest = mission.segments.filter((s) => !used.includes(s.id))
  const count = attempt.chat.length

  useEffect(() => {
    if (pending || count) end.current?.scrollIntoView({ block: 'end' })
  }, [pending, count])

  async function say(message: string) {
    const t = message.trim()
    if (!t || send.isPending) return
    setPending(t)
    setLost(false)
    setText('')
    try {
      setLost(!(await send.mutateAsync([attempt.id, t])))
    } finally {
      setPending(null)
    }
  }
  function onSubmit(e: FormEvent) {
    e.preventDefault()
    void say(text)
  }

  const bubble =
    'ml-auto w-fit max-w-[85%] rounded-3xl rounded-br-none bg-research px-5 py-3 text-lg font-bold leading-loose text-white'

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-end gap-3">
        <Mottomo mood="sure" className="w-20 shrink-0 sm:w-28" />
        <p className="mb-3 text-lg font-bold leading-loose">
          <R>{'{何|なん}でも{聞|き}いてください！'}</R>
        </p>
      </div>
      <p className="mt-2 rounded-2xl bg-sun px-5 py-3 font-bold leading-loose">
        <R>{'{会話|かいわ}のどこかで、モットモは1つまちがえるよ。あやしい{返事|へんじ}をタップして、ふせんをはろう。'}</R>
      </p>

      <ul className="mt-5 grid gap-4" aria-live="polite">
        {attempt.chat.map((c) => {
          const s = mission.segments.find((x) => x.id === c.segment_id)!
          return (
            <li key={c.segment_id} className="grid gap-3">
              <p className={bubble}>{c.text}</p>
              <ul className="mr-6 rounded-2xl bg-white sm:mr-16">
                <DoubtCard
                  segment={s}
                  draft={drafts.find((d) => d.segment_id === s.id)}
                  onToggle={() => toggle(s.id)}
                  onReason={(r) => setReason(s.id, r)}
                />
              </ul>
            </li>
          )
        })}
        {pending && (
          <li className="grid gap-3">
            <p className={bubble}>{pending}</p>
            <p className="font-bold leading-loose">
              <R>{'モットモが{考|かんが}えています…'}</R>
            </p>
          </li>
        )}
        {lost && (
          <li className="rounded-2xl border-2 border-ink/15 bg-white px-4 py-3 leading-loose">
            <R>{'それはまだ{答|こた}えられません。{下|した}のボタンから{聞|き}いてみてね。'}</R>
          </li>
        )}
      </ul>

      {rest.length > 0 && (
        <div className="mt-6 rounded-3xl border-4 border-ink bg-white p-4 sm:p-5">
          <p className="font-bold leading-loose">
            <R>{`あと${rest.length}つ{聞|き}いてみよう`}</R>
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {rest.map((s) => (
              <Button key={s.id} variant="paper" disabled={!!pending} onClick={() => say(plain(s.prompt!))}>
                <span>
                  <R>{s.prompt!}</R>
                </span>
              </Button>
            ))}
          </div>
          <form onSubmit={onSubmit} className="mt-3 flex gap-2">
            <Input
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={60}
              aria-label="モットモに聞くこと"
              placeholder="自分の言葉で聞いてもいいよ"
              className="border-2"
            />
            <Button type="submit" variant="research" className="h-12 px-4" disabled={!text.trim() || !!pending} aria-label="送る">
              <Send />
            </Button>
          </form>
        </div>
      )}

      <div className="mt-5 flex flex-col items-center gap-2 sm:flex-row sm:justify-between">
        <p className="font-bold leading-loose">
          {rest.length > 0 ? (
            <R>{'ぜんぶ{聞|き}いたら、{調|しら}べに{行|い}けるよ'}</R>
          ) : drafts.length === 0 ? (
            <R>{'まちがいはどれかな？ {読|よ}み{返|かえ}してふせんをはろう'}</R>
          ) : missing ? (
            <R>{`{理由|りゆう}をえらんでね（あと${missing}つ）`}</R>
          ) : (
            <R>{`ふせん ${drafts.length}まい。{調|しら}べてたしかめよう！`}</R>
          )}
        </p>
        <Button
          variant="doubt"
          size="xl"
          className="w-full sm:w-auto"
          disabled={rest.length > 0 || !ready || saving || setStep.isPending}
          onClick={() => setStep.mutate([attempt.id, 'research'])}
        >
          <span>
            <R>{'{調|しら}べに{行|い}く'}</R>
          </span>
          <ArrowRight />
        </Button>
      </div>
      <div ref={end} className="scroll-mb-4" />
    </div>
  )
}
