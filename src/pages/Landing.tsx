import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, PencilLine, Presentation, StickyNote } from 'lucide-react'
import { R } from '@/components/common/Furigana'
import { Mottomo } from '@/components/common/Mottomo'
import { Button } from '@/components/ui/button'
import { useSession } from '@/store/session'

const STEPS = [
  { icon: StickyNote, color: 'bg-doubt', name: '{疑|うたが}う', text: 'AIの{答|こた}えを{読|よ}んで、「ホント？」と{思|おも}うところにふせんをはる' },
  { icon: BookOpen, color: 'bg-research', name: '{調|しら}べる', text: '{公式|こうしき}サイトや{図|ず}かんを{読|よ}みくらべて、たしかめる' },
  { icon: PencilLine, color: 'bg-explain', name: '{説明|せつめい}する', text: '「どこが・{何|なに}で・{本当|ほんとう}は」を{自分|じぶん}の{言葉|ことば}で{書|か}く' },
]

export default function Landing() {
  const [caught, setCaught] = useState(false)
  const studentId = useSession((s) => s.studentId)

  return (
    <main className="min-h-dvh bg-notebook text-ink">
      <section className="bg-sun">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 pb-12 pt-8 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-12 lg:pb-16 lg:pt-12">
          <div>
            <p className="font-bold">AI見極め力育成プロジェクト</p>
            <h1 className="mt-3 font-round text-5xl font-extrabold leading-tight sm:text-7xl">
              それ、
              <br />
              ホント？
            </h1>
            <p className="mt-4 max-w-md text-lg leading-loose">
              <R>{'AIは、ときどきウソを{本当|ほんとう}のように{話|はな}します。どこがあやしいか、{見|み}ぬけるかな。'}</R>
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button asChild variant="ink" size="xl">
                <Link to={studentId ? '/play' : '/join'}>
                  <span>
                    ミッションをはじめる
                  </span>
                </Link>
              </Button>
              <Button asChild variant="paper" size="xl">
                <Link to="/teacher">
                  <Presentation />
                  先生用の画面
                </Link>
              </Button>
            </div>
          </div>

          <div className="flex items-end gap-2 sm:gap-4">
            <Mottomo mood={caught ? 'caught' : 'sure'} className="w-28 shrink-0 sm:w-44" />
            <div className="relative mb-10 flex-1 sm:mb-16">
              <button
                type="button"
                onClick={() => setCaught((c) => !c)}
                aria-pressed={caught}
                className="w-full rounded-3xl rounded-bl-none border-4 border-ink bg-white p-5 text-left text-xl font-bold leading-loose transition-colors hover:bg-doubt-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-research sm:p-7 sm:text-2xl sm:leading-loose"
              >
                <R>{'{富士山|ふじさん}はもう{火山|かざん}ではないので、ふん{火|か}しませんよ！'}</R>
              </button>
              {caught ? (
                <span className="pointer-events-none absolute -right-2 -top-7 animate-stick bg-doubt px-4 py-2 font-round text-xl font-extrabold text-white shadow-md">
                  ホント？
                </span>
              ) : null}
              <p className="mt-3 text-sm font-bold" aria-live="polite">
                {caught ? (
                  <R>{'{見|み}ぬいた！{富士山|ふじさん}は{今|いま}も{活火山|かつかざん}です。'}</R>
                ) : (
                  <R>{'↑あやしいと{思|おも}ったら、タップしてみよう'}</R>
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-12">
        <h2 className="font-round text-2xl font-extrabold leading-relaxed">
          <R>{'{見|み}ぬくための3ステップ'}</R>
        </h2>
        <ol className="mt-5 grid gap-6 md:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.name} className="flex gap-4">
              <span className={`grid size-14 shrink-0 place-items-center rounded-2xl text-white ${s.color}`}>
                <s.icon className="size-7" />
              </span>
              <div>
                <h3 className="font-round text-xl font-extrabold leading-relaxed">
                  <R>{s.name}</R>
                </h3>
                <p className="mt-1 leading-loose">
                  <R>{s.text}</R>
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </main>
  )
}
