/**
 * ドメイン型。Supabase（Postgres）のテーブルと 1:1 になるよう snake_case で定義する。
 * 連携時は `supabase gen types typescript` の生成型に置き換えられる。
 *
 * 子テーブルを配列で持つ型（Mission.segments / Attempt.doubts など）は、
 * `select('*, doubts(*), source_views(*), explanation:explanations(*)')` の戻り値と同じ形。
 */

/** 学習ステップ。done = 説明まで提出済み */
export type Step = 'doubt' | 'research' | 'explain' | 'done'

/** 45分授業の進行フェーズ */
export type LessonPhase = 'intro' | 'doubt' | 'research' | 'explain' | 'reflect'

export type DoubtReason = 'number' | 'too_sure' | 'differs' | 'outdated' | 'hunch'
export type Verdict = 'wrong' | 'right' | 'unknown'
export type SourceKind = 'official' | 'book' | 'blog' | 'sns'
export type Grade = 'A' | 'B' | 'C'
export type SelfCheck = 'where' | 'source' | 'truth'

/** classes */
export interface SchoolClass {
  id: string
  name: string
  join_code: string
  teacher_name: string
}

/** students */
export interface Student {
  id: string
  class_id: string
  number: number
  display_name: string
}

/** mission_segments：AIの回答を1文ずつ分けたもの */
export interface MissionSegment {
  id: string
  mission_id: string
  position: number
  /** レベル3：この返事を引き出す質問の例。レベル1・2では null */
  prompt: string | null
  text: string
}

/** mission_sources：児童が調べるときに読む資料 */
export interface MissionSource {
  id: string
  mission_id: string
  kind: SourceKind
  title: string
  body: string
  /** 実在するページのURL。教材用に書いた資料は null */
  url: string | null
}

/** missions：text 系は {漢字|かんじ} 形式のふりがな記法を含む */
export interface Mission {
  id: string
  title: string
  subject: string
  /** 学習レベル。1=クイズ / 2=自分の質問をAIに聞く / 3=AIと会話する */
  stage: 1 | 2 | 3
  /** 同じ話題で内容がちがう版をまとめるID */
  topic_id: string
  /** 児童の入力からAIが作ったもの */
  generated: boolean
  /** 問題のむずかしさ */
  level: 1 | 2 | 3
  aim: string
  question: string
  segments: MissionSegment[]
  sources: MissionSource[]
}

/**
 * mission_answers / source_answers：正解データ。
 * 児童が提出前に読めないよう Mission とは別テーブルに分け、RLS で保護する前提。
 */
export interface SegmentAnswer {
  segment_id: string
  is_error: boolean
  explanation: string
  /** まちがいの文だけ：本当はどうか（短文） */
  truth: string | null
}
export interface SourceAnswer {
  source_id: string
  is_reliable: boolean
  note: string
}
export interface AnswerKey {
  mission_id: string
  segments: SegmentAnswer[]
  sources: SourceAnswer[]
}

/** lessons：授業1コマ */
export interface Lesson {
  id: string
  class_id: string
  mission_id: string
  status: 'live' | 'finished'
  phase: LessonPhase
  phase_started_at: string
  started_at: string
  finished_at: string | null
}

/** doubts：疑った箇所と、その判定 */
export interface Doubt {
  segment_id: string
  reason: DoubtReason
  verdict: Verdict | null
  evidence_source_id: string | null
}

/** source_views：開いた資料のログ */
export interface SourceView {
  source_id: string
  viewed_at: string
}

/** explanations */
export interface Explanation {
  body: string
  self_checks: SelfCheck[]
  is_featured: boolean
  submitted_at: string
}

/** evaluations：先生による観点別評価（思考・判断・表現） */
export interface Evaluation {
  grade: Grade | null
  comment: string
  evaluated_at: string
}

/** chat_messages：レベル3で児童が送った質問と、それに答えた文 */
export interface ChatTurn {
  segment_id: string
  text: string
}

/** attempts：児童1人 × ミッション1回分の思考ログ */
export interface Attempt {
  id: string
  student_id: string
  mission_id: string
  /** null = 授業外の自主学習 */
  lesson_id: string | null
  current_step: Step
  started_at: string
  updated_at: string
  /** レベル2で児童が入力した質問 */
  question: string | null
  chat: ChatTurn[]
  /** レベル3：次に聞ける質問の例 */
  suggestions: string[]
  doubts: Doubt[]
  source_views: SourceView[]
  explanation: Explanation | null
  evaluation: Evaluation | null
}
