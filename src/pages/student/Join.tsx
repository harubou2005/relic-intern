import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { repository } from '@/data'
import { R } from '@/components/common/Furigana'
import { Logo } from '@/components/common/Logo'
import { Mottomo } from '@/components/common/Mottomo'
import { FuriganaSwitch } from '@/components/student/FuriganaSwitch'
import { Button } from '@/components/ui/button'
import { Input, Label } from '@/components/ui/form-controls'
import { useStudents } from '@/hooks/queries'
import { cn } from '@/lib/utils'
import { useSession } from '@/store/session'
import type { SchoolClass, Student } from '@/types/domain'

export default function Join() {
  const [code, setCode] = useState('')
  const [error, setError] = useState(false)
  const [cls, setCls] = useState<SchoolClass | null>(null)
  const [who, setWho] = useState<Student | null>(null)
  const { data: students } = useStudents(cls?.id ?? null)
  const joinClass = useSession((s) => s.joinClass)
  const navigate = useNavigate()

  async function onCode(e: FormEvent) {
    e.preventDefault()
    const found = await repository.findClassByCode(code)
    setError(!found)
    setCls(found)
  }
  async function onJoin() {
    if (!cls || !who) return
    await repository.joinAsStudent(who.id)
    joinClass(cls.id, who.id)
    navigate('/play')
  }

  return (
    <div className="min-h-dvh bg-notebook text-ink">
      <header className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4">
        <Logo />
        <FuriganaSwitch />
      </header>
      <main className="mx-auto max-w-3xl px-4 pb-16 pt-6">
        {!cls ? (
          <form onSubmit={onCode} className="mx-auto max-w-md rounded-3xl border-2 border-ink/15 bg-white p-6 sm:p-8">
            <Mottomo mood="happy" className="mx-auto w-24" />
            <h1 className="mt-3 text-center font-round text-2xl font-extrabold leading-relaxed"><R>{'クラスコードを{入|い}れよう'}</R></h1>
            <Label htmlFor="code" className="mt-5 block text-base leading-loose">
              <R>{'{先生|せんせい}から{聞|き}いた4けたの{数字|すうじ}'}</R>
            </Label>
            <Input
              id="code"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.normalize('NFKC').replace(/\D/g, ''))
                setError(false)
              }}
              inputMode="numeric"
              autoComplete="off"
              maxLength={4}
              autoFocus
              aria-invalid={error}
              aria-describedby="code-help"
              className="mt-2 h-20 text-center font-round text-4xl font-extrabold tracking-[0.3em]"
            />
            <p id="code-help" aria-live="polite" className={cn('mt-2 min-h-8 leading-loose', error && 'font-bold text-doubt-deep')}>
              {error ? <R>{'クラスが{見|み}つかりません。{数字|すうじ}をもう{一度|いちど}たしかめてね。'}</R> : 'お試し用のコード：5210'}
            </p>
            <Button type="submit" variant="ink" size="xl" className="mt-3 w-full" disabled={code.length !== 4}>
              つぎへ
            </Button>
          </form>
        ) : (
          <div>
            <Button variant="ghost" onClick={() => { setCls(null); setWho(null) }}>
              <ArrowLeft />
              もどる
            </Button>
            <h1 className="mt-3 font-round text-2xl font-extrabold leading-relaxed">
              <R>{`${cls.name}の、{何番|なんばん}ですか？`}</R>
            </h1>
            <div className="mt-5 grid grid-cols-4 gap-2 sm:grid-cols-7">
              {students?.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={who?.id === s.id}
                  onClick={() => setWho(s)}
                  className={cn(
                    'min-h-16 rounded-2xl border-2 border-ink/15 bg-white p-2 text-center transition-colors hover:bg-sun-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-research',
                    who?.id === s.id && 'border-ink bg-sun hover:bg-sun',
                  )}
                >
                  <span className="block font-round text-xl font-extrabold">{s.number}</span>
                  <span className="block text-xs">{s.display_name}</span>
                </button>
              ))}
            </div>
            <Button variant="ink" size="xl" className="mt-6 w-full sm:w-auto" disabled={!who} onClick={onJoin}>
              {who ? `${who.number}ばん ${who.display_name} ではじめる` : 'ばんごうをえらぼう'}
            </Button>
          </div>
        )}
      </main>
    </div>
  )
}
