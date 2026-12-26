import type {
  AnswerKey,
  Attempt,
  Doubt,
  Evaluation,
  Explanation,
  Lesson,
  LessonPhase,
  Mission,
  SchoolClass,
  Step,
  Student,
} from '@/types/domain'

/**
 * 画面とデータの境界。画面は必ずこのインターフェース（とその上の hooks）だけを使う。
 * Supabase 連携時は、これを満たす supabaseRepository を作り data/index.ts で差し替える。
 */
export interface Repository {
  findClassByCode(code: string): Promise<SchoolClass | null>
  getClass(classId: string): Promise<SchoolClass>
  listStudents(classId: string): Promise<Student[]>
  /** 児童としてクラスに入る（Supabase では匿名認証 + students への紐づけ） */
  joinAsStudent(studentId: string): Promise<Student>

  listMissions(): Promise<Mission[]>
  /** 先生、または提出済みの児童だけが読める正解データ */
  listAnswerKeys(): Promise<AnswerKey[]>

  listLessons(classId: string): Promise<Lesson[]>
  startLesson(classId: string, missionId: string): Promise<Lesson>
  setLessonPhase(lessonId: string, phase: LessonPhase): Promise<void>
  finishLesson(lessonId: string): Promise<void>

  listClassAttempts(classId: string): Promise<Attempt[]>
  listStudentAttempts(studentId: string): Promise<Attempt[]>
  /** 続きがあれば再開し、なければ新しく作る */
  openAttempt(studentId: string, missionId: string): Promise<Attempt>
  retryAttempt(attemptId: string): Promise<Attempt>
  /** レベル2：自分の質問をAIに聞く。答えられない話題なら null */
  askQuestion(studentId: string, question: string): Promise<Attempt | null>
  /** レベル3：話題を選んで会話を始める。とちゅうの会話があれば再開する */
  startChat(studentId: string, topicId: string): Promise<Attempt>
  /** レベル3：AIに話しかける。返事ができなければ false */
  sendChat(attemptId: string, text: string): Promise<boolean>
  saveDoubts(attemptId: string, doubts: Doubt[]): Promise<void>
  recordSourceView(attemptId: string, sourceId: string): Promise<void>
  setStep(attemptId: string, step: Step): Promise<void>
  submitExplanation(attemptId: string, input: Pick<Explanation, 'body' | 'self_checks'>): Promise<void>

  setFeatured(attemptId: string, featured: boolean): Promise<void>
  saveEvaluation(attemptId: string, input: Pick<Evaluation, 'grade' | 'comment'>): Promise<void>

  /** 変更通知。Supabase では Realtime の postgres_changes に対応 */
  subscribe(onChange: () => void): () => void
}
