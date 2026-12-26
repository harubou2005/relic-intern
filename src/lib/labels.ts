import type { DoubtReason, LessonPhase, SelfCheck, SourceKind, Step, Verdict } from '@/types/domain'

/** 表示文言。{漢字|かんじ} は児童画面で <R>、先生画面では plain() で表示する */
export const REASONS: Record<DoubtReason, string> = {
  differs: '{知|し}っていることとちがう',
  number: '{数字|すうじ}や{名前|なまえ}があやしい',
  too_sure: '{言|い}い{切|き}りすぎ',
  outdated: '{情報|じょうほう}が{古|ふる}いかも',
  hunch: 'なんとなく{気|き}になる',
}

export const VERDICTS: Record<Verdict, string> = {
  wrong: 'まちがいだった',
  right: '{正|ただ}しかった',
  unknown: 'まだ{分|わ}からない',
}

export const SOURCE_KINDS: Record<SourceKind, string> = {
  official: '{公式|こうしき}サイト',
  book: '{本|ほん}・{図|ず}かん',
  blog: '{個人|こじん}のブログ',
  sns: 'SNS・{動画|どうが}',
}

export const SELF_CHECKS: Record<SelfCheck, string> = {
  where: '「どこが」あやしいか{書|か}いた',
  source: '「{何|なに}で」{調|しら}べたか{書|か}いた',
  truth: '「{本当|ほんとう}は」どうだったか{書|か}いた',
}

export const STEPS: Record<Step, string> = {
  doubt: '疑う',
  research: '調べる',
  explain: '説明する',
  done: '提出済み',
}

/** 学習レベルの名前 */
export const STAGES: Record<1 | 2 | 3, string> = {
  1: 'クイズで{見|み}ぬく',
  2: '{自分|じぶん}の{質問|しつもん}をたしかめる',
  3: '{会話|かいわ}の{中|なか}で{見|み}ぬく',
}

export interface PhaseInfo {
  id: LessonPhase
  label: string
  minutes: number
  prompt: string
}

/** 45分（1コマ）の授業プラン */
export const PHASES: PhaseInfo[] = [
  { id: 'intro', label: '導入', minutes: 5, prompt: 'AIに聞いたことはありますか？ AIの答えは、いつも正しいと思いますか？' },
  { id: 'doubt', label: '疑う', minutes: 8, prompt: 'AIの答えを読んで「ホント？」と思うところに、ふせんをはりましょう。理由も選びます。' },
  { id: 'research', label: '調べる', minutes: 12, prompt: '資料を2つ以上読みくらべましょう。その資料は、だれが書いたものですか？' },
  { id: 'explain', label: '説明する', minutes: 10, prompt: '「どこが・何で調べて・本当は」の3つを入れて、自分の言葉で書きましょう。' },
  { id: 'reflect', label: 'ふり返り', minutes: 10, prompt: 'みんなはどこを疑いましたか？ これからAIを使うとき、何に気をつけますか？' },
]
export const phaseIndex = (p: LessonPhase) => PHASES.findIndex((x) => x.id === p)
