import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Check, Send } from 'lucide-react'
import { R } from '@/components/common/Furigana'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/form-controls'
import { useRepo } from '@/hooks/queries'
import { plain } from '@/lib/furigana'
import { SELF_CHECKS, VERDICTS } from '@/lib/labels'
import { cn } from '@/lib/utils'
import type { Attempt, Mission, SelfCheck } from '@/types/domain'

const MIN = 15

export function ExplainStep({ mission, attempt }: { mission: Mission; attempt: Attempt }) {
  const draftKey = `sore-honto-draft-${attempt.id}`
  const [body, setBody] = useState(() => sessionStorage.getItem(draftKey) ?? '')
  const [checks, setChecks] = useState<SelfCheck[]>([])
  const ref = useRef<HTMLTextAreaElement>(null)
  const submit = useRepo('submitExplanation')
  const setStep = useRepo('setStep')
  const navigate = useNavigate()

  // 「まちがいだった」と判定した文を優先して、書き出しのヒントに使う
  const main = attempt.doubts.find((d) => d.verdict === 'wrong') ?? attempt.doubts[0]
  const segment = mission.segments.find((s) => s.id === main.segment_id)!
  const source = mission.sources.find((s) => s.id === main.evidence_source_id)
  const starters = [
    { label: '「どこが」', text: `AIは「${plain(segment.text).replace(/。$/, '')}」と言って${main.verdict === 'right' ? 'いました。' : 'いたけれど、'}` },
    { label: '「{何|なに}で」', text: `「${source ? plain(source.title) : ''}」で調べたら、` },
    { label: '「{本当|ほんとう}は」', text: '本当は、' },
    { label: '「これからは」', text: 'これからは、' },
  ]

  function change(v: string) {
    setBody(v)
    sessionStorage.setItem(draftKey, v)
  }
  const tooShort = body.trim().length < MIN

  async function onSubmit() {
    await submit.mutateAsync([attempt.id, { body: body.trim(), self_checks: checks }])
    sessionStorage.removeItem(draftKey)
    navigate(`/play/${mission.id}/result`)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[4fr_8fr]">
      <aside>
        <h2 className="font-round text-xl font-extrabold leading-loose">
          <R>{'{調|しら}べて{分|わ}かったこと'}</R>
        </h2>
        <ul className="mt-2 grid gap-3">
          {attempt.doubts.map((d) => {
            const src = mission.sources.find((s) => s.id === d.evidence_source_id)
            return (
              <li key={d.segment_id} className="rounded-2xl border-2 border-ink/10 bg-white p-4">
                <p className="leading-loose">
                  <R>{mission.segments.find((s) => s.id === d.segment_id)!.text}</R>
                </p>
                <p className="mt-1 font-bold leading-loose text-research-deep">
                  → {d.verdict && <R>{VERDICTS[d.verdict]}</R>}
                </p>
                {src && (
                  <p className="text-sm leading-loose">
                    <R>{src.title}</R>
                  </p>
                )}
              </li>
            )
          })}
        </ul>
      </aside>

      <section className="rounded-3xl border-4 border-ink bg-white p-5 sm:p-7">
        <label htmlFor="explain" className="font-round text-xl font-extrabold leading-loose">
          <R>{'{友|とも}だちに{教|おし}えるつもりで、{自分|じぶん}の{言葉|ことば}で{書|か}こう'}</R>
        </label>
        <p className="mt-1 leading-loose">
          <R>{'こまったら、{書|か}き{出|だ}しのボタンを{使|つか}ってね。'}</R>
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {starters.map((s) => (
            <Button
              key={s.label}
              variant="paper"
              onClick={() => {
                change(body + s.text)
                ref.current?.focus()
              }}
            >
              <span>
                <R>{s.label}</R>
              </span>
            </Button>
          ))}
        </div>
        <Textarea
          id="explain"
          ref={ref}
          value={body}
          onChange={(e) => change(e.target.value)}
          maxLength={400}
          aria-describedby="explain-count"
          className="mt-3 min-h-48 border-2 text-lg leading-loose"
        />
        <p id="explain-count" className="mt-1 text-right text-sm">
          {body.length}／400<R>{'{文字|もじ}'}</R>
        </p>

        <fieldset className="mt-2">
          <legend className="font-bold leading-loose">
            <R>{'{読|よ}み{返|かえ}して、{書|か}けたものにチェックしよう'}</R>
          </legend>
          <div className="mt-1 grid gap-2">
            {(Object.keys(SELF_CHECKS) as SelfCheck[]).map((k) => {
              const on = checks.includes(k)
              return (
                <button
                  key={k}
                  type="button"
                  role="checkbox"
                  aria-checked={on}
                  onClick={() => setChecks(on ? checks.filter((c) => c !== k) : [...checks, k])}
                  className={cn(
                    'flex min-h-12 items-center gap-3 rounded-xl border-2 px-3 py-1 text-left leading-loose transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-research',
                    on ? 'border-explain bg-explain-soft' : 'border-ink/15 hover:bg-paper',
                  )}
                >
                  <span className={cn('grid size-7 shrink-0 place-items-center rounded-md border-2', on ? 'border-explain bg-explain text-white' : 'border-ink/40')}>
                    {on && <Check className="size-5" />}
                  </span>
                  <span>
                    <R>{SELF_CHECKS[k]}</R>
                  </span>
                </button>
              )
            })}
          </div>
        </fieldset>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Button variant="ghost" onClick={() => setStep.mutate([attempt.id, 'research'])}>
            <ArrowLeft />
            <span>
              <R>{'{調|しら}べなおす'}</R>
            </span>
          </Button>
          <Button variant="explain" size="xl" disabled={tooShort || submit.isPending} onClick={onSubmit}>
            <Send />
            <span>
              {tooShort ? (
                <R>{`あと${MIN - body.trim().length}{文字|もじ}{書|か}こう`}</R>
              ) : (
                <R>{'{先生|せんせい}に{出|だ}す'}</R>
              )}
            </span>
          </Button>
        </div>
      </section>
    </div>
  )
}
