import { useSession } from '@/store/session'
import { parseFurigana } from '@/lib/furigana'

/** ふりがな付きテキスト。ヘッダーの「ふりがな」スイッチに連動する */
export function R({ children }: { children: string }) {
  const on = useSession((s) => s.furigana)
  return (
    <>
      {parseFurigana(children).map((p, i) =>
        p.ruby && on ? (
          <ruby key={i}>
            {p.base}
            <rt aria-hidden="true">{p.ruby}</rt>
          </ruby>
        ) : (
          <span key={i}>{p.base}</span>
        ),
      )}
    </>
  )
}
