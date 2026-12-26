import { plain } from '@/lib/furigana'
import { CHAT_TURNS } from '@/lib/levels'
import type { AnswerKey, Attempt, Lesson, Mission, SchoolClass, Student } from '@/types/domain'
import { callAi, isAiReady } from '../ai/client'
import type { Statement } from '../ai/contract'
import type { Repository } from '../repository'
import { findAskTopic, findReply } from './aiTopics'
import { ANSWER_KEYS, MISSIONS } from './missions'
import { advance, buildUpTo, newAttempt, seeded } from './simulate'

/**
 * localStorage を簡易DBとして使うモック。
 * storage イベントで別タブにも届くので、児童画面と先生画面を並べて同期を試せる。
 */
const KEY = 'sore-honto-db-v3'
const CLASS_ID = 'class-5-2'
/** デモ用：手が止まっている児童（出席番号） */
const STUCK = [7, 19]

interface Db {
  classes: SchoolClass[]
  students: Student[]
  lessons: Lesson[]
  attempts: Attempt[]
  /** 児童の入力からAIが作った教材と正解 */
  missions: Mission[]
  keys: AnswerKey[]
  /** 実際に人が操作している児童。自動進行の対象外にする */
  joined: string[]
}

const NAMES =
  'あおい,いつき,うみ,えいた,おとは,かえで,きいち,くるみ,けいと,こはる,さくや,しおり,すばる,せな,そうた,たまき,ちひろ,つむぎ,てつや,とうま,なつめ,にこ,はると,ひなた,ふうか,まひろ,みつき,りく'.split(',')

function seed(): Db {
  const now = Date.now()
  const iso = (msAgo: number) => new Date(now - msAgo).toISOString()
  const MIN = 60_000
  const DAY = 24 * 60 * MIN
  const r = seeded(52)

  const students = NAMES.map((n, i): Student => ({
    id: `st-${i + 1}`,
    class_id: CLASS_ID,
    number: i + 1,
    display_name: n,
  }))
  const past = (id: string, mission_id: string, daysAgo: number): Lesson => ({
    id,
    class_id: CLASS_ID,
    mission_id,
    status: 'finished',
    phase: 'reflect',
    phase_started_at: iso(daysAgo * DAY),
    started_at: iso(daysAgo * DAY + 40 * MIN),
    finished_at: iso(daysAgo * DAY),
  })
  const lessons: Lesson[] = [
    past('lesson-1', 'fuji', 14),
    past('lesson-2', 'tako', 7),
    {
      id: 'lesson-3',
      class_id: CLASS_ID,
      mission_id: 'osatsu',
      status: 'live',
      phase: 'research',
      phase_started_at: iso(4 * MIN),
      started_at: iso(17 * MIN),
      finished_at: null,
    },
  ]

  const attempts: Attempt[] = []
  for (const lesson of lessons) {
    for (const s of students) {
      const base = newAttempt(`${lesson.id}-${s.id}`, s.id, lesson.mission_id, lesson.id, lesson.started_at)
      if (lesson.status === 'finished') {
        const a = buildUpTo(base, 'done', 'reflect', lesson.phase_started_at, r)
        if (lesson.id === 'lesson-1') {
          const n = a.explanation!.self_checks.length
          a.evaluation = {
            grade: n === 3 ? (r() < 0.5 ? 'A' : 'B') : 'C',
            comment: n === 3 ? 'どの資料で確かめたかが、はっきり書けていますね。' : '「何で調べたか」も書くと、もっと伝わりますよ。',
            evaluated_at: iso(12 * DAY),
          }
        }
        if ([3, 10, 22].includes(s.number)) a.explanation!.is_featured = true
        attempts.push(a)
        continue
      }
      if (STUCK.includes(s.number)) {
        attempts.push({ ...base, updated_at: iso(6 * MIN) })
      } else if (s.number % 9 !== 0) {
        const at = iso(Math.floor(r() * 100) * 1000)
        let a = buildUpTo(base, s.number % 4 === 0 ? 'research' : 'explain', 'research', at, r)
        // 早く終わった児童
        if (s.number % 7 === 3) a = buildUpTo(a, 'done', 'explain', at, r)
        attempts.push(a)
      }
    }
  }
  return {
    classes: [{ id: CLASS_ID, name: '5年2組', join_code: '5210', teacher_name: '担任の先生' }],
    students,
    lessons,
    attempts,
    missions: [],
    keys: [],
    joined: [],
  }
}

let memory: Db | null = null
const listeners = new Set<() => void>()

function read(): Db {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as Db
  } catch {
    // ストレージが使えない端末では、メモリ上だけで動かす
  }
  if (!memory) memory = seed()
  write(memory)
  return memory
}
function write(db: Db) {
  memory = db
  try {
    localStorage.setItem(KEY, JSON.stringify(db))
  } catch {
    // 同上
  }
}
function mutate<T>(fn: (db: Db) => T): T {
  const db = read()
  const result = fn(db)
  write(db)
  listeners.forEach((l) => l())
  return result
}
const must = <T,>(v: T | undefined, what: string): T => {
  if (!v) throw new Error(`${what}が見つかりません`)
  return v
}
const now = () => new Date().toISOString()
const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`

function patchAttempt(id: string, fn: (a: Attempt) => void, touch = true) {
  mutate((db) => {
    const a = must(db.attempts.find((x) => x.id === id), '記録')
    fn(a)
    if (touch) a.updated_at = now()
  })
}
/** AIが考えている間 */
const thinking = () => new Promise((r) => setTimeout(r, 900))
const newestFirst = (a: Attempt, b: Attempt) => b.started_at.localeCompare(a.started_at)

const SORRY = 'ごめんなさい、それはまだ{答|こた}えられません。{下|した}の{例|れい}から{聞|き}いてみてね。'
const ONLY_EXAMPLES =
  '{今|いま}はおためし{版|ばん}なので、{下|した}の{例|れい}と{同|おな}じような{質問|しつもん}にだけ{答|こた}えられます。{例|れい}からえらんでみてね。'
const allMissions = (db: Db) => [...MISSIONS, ...db.missions]
const preparing = new Map<string, Promise<void>>()

const draftAnswer = (segment_id: string, s: Statement) => ({
  segment_id,
  is_error: s.is_error,
  truth: s.is_error ? s.truth : null,
  explanation: '',
})

/** AIが作った答えを、教材と正解データとして保存し、取り組みを始める */
function addGenerated(
  studentId: string,
  g: { stage: 2 | 3; title: string; subject: string; question: string | null; sentences: Statement[]; suggestions?: string[] },
) {
  return mutate((db) => {
    const id = `ai-${newId()}`
    const segments = g.sentences.map((s, i) => ({
      id: `${id}-s${i + 1}`,
      mission_id: id,
      position: i + 1,
      prompt: null,
      text: s.text,
    }))
    db.missions.push({
      id,
      topic_id: id,
      stage: g.stage,
      generated: true,
      title: g.title,
      subject: g.subject,
      level: g.stage,
      aim: '',
      question: g.question ?? g.title,
      segments,
      sources: [],
    })
    db.keys.push({ mission_id: id, segments: segments.map((s, i) => draftAnswer(s.id, g.sentences[i])), sources: [] })
    const a = {
      ...newAttempt(newId(), studentId, id, null, now()),
      question: g.question,
      suggestions: (g.suggestions ?? []).slice(0, 3),
    }
    db.attempts.push(a)
    return a
  })
}

async function collectSources(missionId: string) {
  const db = read()
  const mission = must(db.missions.find((m) => m.id === missionId), '教材')
  const key = must(db.keys.find((k) => k.mission_id === missionId), '答え')
  const r = await callAi({
    type: 'research',
    topic: plain(mission.title),
    statements: mission.segments.map((s, i) => ({
      text: s.text,
      is_error: key.segments[i].is_error,
      truth: key.segments[i].truth,
    })),
  })
  mutate((d) => {
    const m = d.missions.find((x) => x.id === missionId)
    const k = d.keys.find((x) => x.mission_id === missionId)
    if (!m || !k) return
    m.sources = r.sources.map((s, i) => ({
      id: `${missionId}-r${i + 1}`,
      mission_id: missionId,
      kind: s.kind,
      title: s.title,
      body: s.body,
      url: s.url,
    }))
    // 検索で確かめた結果を、最終的な正解にする
    k.segments = m.segments.map((s, i) => ({ segment_id: s.id, ...r.checks[i] }))
    k.sources = r.sources.map((s, i) => ({ source_id: `${missionId}-r${i + 1}`, is_reliable: s.is_reliable, note: s.note }))
  })
}

const repo: Repository = {
  async findClassByCode(code) {
    return read().classes.find((c) => c.join_code === code) ?? null
  },
  async getClass(id) {
    return must(read().classes.find((c) => c.id === id), 'クラス')
  },
  async listStudents(classId) {
    return read().students.filter((s) => s.class_id === classId)
  },
  async joinAsStudent(studentId) {
    return mutate((db) => {
      const student = must(db.students.find((s) => s.id === studentId), '児童')
      if (!db.joined.includes(studentId)) {
        db.joined.push(studentId)
        // デモで選んだ児童は、レベル1の最初から体験できるようにする
        db.attempts = db.attempts.filter((a) => a.student_id !== studentId)
      }
      return student
    })
  },

  async listMissions() {
    return allMissions(read())
  },
  async listAnswerKeys() {
    return [...ANSWER_KEYS, ...read().keys]
  },

  async listLessons(classId) {
    return read()
      .lessons.filter((l) => l.class_id === classId)
      .sort((a, b) => b.started_at.localeCompare(a.started_at))
  },
  async startLesson(classId, missionId) {
    return mutate((db) => {
      for (const l of db.lessons) {
        if (l.class_id === classId && l.status === 'live') Object.assign(l, { status: 'finished', finished_at: now() })
      }
      const lesson: Lesson = {
        id: newId(),
        class_id: classId,
        mission_id: missionId,
        status: 'live',
        phase: 'intro',
        phase_started_at: now(),
        started_at: now(),
        finished_at: null,
      }
      db.lessons.push(lesson)
      return lesson
    })
  },
  async setLessonPhase(id, phase) {
    mutate((db) => {
      Object.assign(must(db.lessons.find((l) => l.id === id), '授業'), { phase, phase_started_at: now() })
    })
  },
  async finishLesson(id) {
    mutate((db) => {
      Object.assign(must(db.lessons.find((l) => l.id === id), '授業'), { status: 'finished', finished_at: now() })
    })
  },

  async listClassAttempts(classId) {
    const db = read()
    const ids = new Set(db.students.filter((s) => s.class_id === classId).map((s) => s.id))
    return db.attempts.filter((a) => ids.has(a.student_id))
  },
  async listStudentAttempts(studentId) {
    return read().attempts.filter((a) => a.student_id === studentId).sort(newestFirst)
  },
  async openAttempt(studentId, missionId) {
    const db = read()
    const mine = db.attempts.filter((a) => a.student_id === studentId && a.mission_id === missionId).sort(newestFirst)
    const live = db.lessons.find((l) => l.status === 'live' && l.mission_id === missionId)
    const needsLessonAttempt = live && !mine.some((a) => a.lesson_id === live.id)
    if (mine.length && !needsLessonAttempt) return mine[0]
    return mutate((d) => {
      const a = newAttempt(newId(), studentId, missionId, live?.id ?? null, now())
      d.attempts.push(a)
      return a
    })
  },
  async retryAttempt(id) {
    return mutate((db) => {
      const old = must(db.attempts.find((a) => a.id === id), '記録')
      const a = newAttempt(newId(), old.student_id, old.mission_id, null, now())
      db.attempts.push(a)
      return a
    })
  },
  isAiReady,
  async askQuestion(studentId, question) {
    if (await isAiReady()) {
      const r = await callAi({ type: 'ask', question })
      if (!r.ok || !r.sentences.length) return { attempt: null, message: r.message || SORRY }
      const attempt = addGenerated(studentId, { stage: 2, title: r.title, subject: r.subject, question, sentences: r.sentences })
      // 児童が答えを読んでいる間に、資料を先に集めておく
      void repo.prepareSources(attempt.id).catch(() => undefined)
      return { attempt, message: null }
    }
    await thinking()
    const topic = findAskTopic(question)
    if (!topic) return { attempt: null, message: ONLY_EXAMPLES }
    const attempt = mutate((db) => {
      const seen = db.attempts.filter((a) => a.student_id === studentId).map((a) => a.mission_id)
      const versions = MISSIONS.filter((m) => m.stage === 2 && m.topic_id === topic)
      const fresh = versions.filter((m) => !seen.includes(m.id))
      const pool = fresh.length ? fresh : versions
      // 正しい答えとまちがいのある答えが、だいたい半分ずつ出るようにする
      const ok = pool.find((m) => m.id.endsWith('-ok'))
      const ng = pool.filter((m) => m !== ok)
      const mission = ok && (!ng.length || Math.random() < 0.5) ? ok : ng[Math.floor(Math.random() * ng.length)]
      const a = { ...newAttempt(newId(), studentId, mission.id, null, now()), question }
      db.attempts.push(a)
      return a
    })
    return { attempt, message: null }
  },
  async startChat(studentId, topic) {
    if (await isAiReady()) {
      const r = await callAi({ type: 'topic', topic })
      if (!r.ok) return { attempt: null, message: r.message || SORRY }
      const attempt = addGenerated(studentId, {
        stage: 3,
        title: r.title,
        subject: r.subject,
        question: null,
        sentences: [],
        suggestions: r.suggestions,
      })
      return { attempt, message: null }
    }
    const attempt = mutate((db) => {
      const versions = MISSIONS.filter((m) => m.stage === 3 && m.topic_id === topic)
      const mine = db.attempts.filter((a) => a.student_id === studentId && versions.some((m) => m.id === a.mission_id))
      const open = mine.find((a) => a.current_step !== 'done')
      if (open) return open
      const fresh = versions.filter((m) => !mine.some((a) => a.mission_id === m.id))
      const pool = fresh.length ? fresh : versions
      const mission = pool[Math.floor(Math.random() * pool.length)]
      const a = newAttempt(newId(), studentId, mission.id, null, now())
      a.suggestions = mission.segments.map((s) => s.prompt!)
      db.attempts.push(a)
      return a
    })
    return { attempt, message: null }
  },
  async sendChat(id, text) {
    const db = read()
    const a = must(db.attempts.find((x) => x.id === id), '記録')
    const mission = must(allMissions(db).find((m) => m.id === a.mission_id), '教材')
    if (mission.generated) {
      const key = must(db.keys.find((k) => k.mission_id === mission.id), '答え')
      const r = await callAi({
        type: 'chat',
        topic: plain(mission.title),
        question: text,
        turns: CHAT_TURNS,
        history: a.chat.map((c) => {
          const ans = key.segments.find((s) => s.segment_id === c.segment_id)!
          return {
            question: c.text,
            text: mission.segments.find((s) => s.id === c.segment_id)!.text,
            is_error: ans.is_error,
            truth: ans.truth,
          }
        }),
      })
      if (!r.ok || !r.text) return r.message || SORRY
      mutate((d) => {
        const m = d.missions.find((x) => x.id === mission.id)!
        const at = d.attempts.find((x) => x.id === id)!
        const segment_id = `${m.id}-s${m.segments.length + 1}`
        m.segments.push({ id: segment_id, mission_id: m.id, position: m.segments.length + 1, prompt: text, text: r.text })
        d.keys.find((k) => k.mission_id === m.id)!.segments.push(draftAnswer(segment_id, r))
        at.chat.push({ segment_id, text })
        at.suggestions = r.suggestions.slice(0, 3)
        at.updated_at = now()
      })
      if (a.chat.length + 1 >= CHAT_TURNS) void repo.prepareSources(id).catch(() => undefined)
      return null
    }
    await thinking()
    const used = a.chat.map((c) => c.segment_id)
    const reply = findReply(mission, text, used)
    if (!reply) return SORRY
    patchAttempt(id, (x) => {
      x.chat.push({ segment_id: reply.id, text })
      x.suggestions = mission.segments.filter((s) => s.id !== reply.id && !used.includes(s.id)).map((s) => s.prompt!)
    })
    return null
  },
  async prepareSources(id) {
    const db = read()
    const a = must(db.attempts.find((x) => x.id === id), '記録')
    const mission = must(allMissions(db).find((m) => m.id === a.mission_id), '教材')
    if (mission.sources.length) return
    // 裏での準備と画面からの呼び出しが重なっても、AIを呼ぶのは1回だけにする
    const running = preparing.get(mission.id)
    if (running) return running
    const job = collectSources(mission.id).finally(() => preparing.delete(mission.id))
    preparing.set(mission.id, job)
    return job
  },
  async saveDoubts(id, doubts) {
    patchAttempt(id, (a) => void (a.doubts = doubts))
  },
  async recordSourceView(id, sourceId) {
    patchAttempt(id, (a) => {
      if (!a.source_views.some((v) => v.source_id === sourceId)) {
        a.source_views.push({ source_id: sourceId, viewed_at: now() })
      }
    })
  },
  async setStep(id, step) {
    patchAttempt(id, (a) => void (a.current_step = step))
  },
  async submitExplanation(id, input) {
    patchAttempt(id, (a) => {
      a.explanation = { ...input, is_featured: false, submitted_at: now() }
      a.current_step = 'done'
    })
  },
  async setFeatured(id, featured) {
    patchAttempt(id, (a) => void (a.explanation && (a.explanation.is_featured = featured)), false)
  },
  async saveEvaluation(id, input) {
    patchAttempt(id, (a) => void (a.evaluation = { ...input, evaluated_at: now() }), false)
  },

  subscribe(onChange) {
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY || e.key === null) onChange()
    }
    listeners.add(onChange)
    window.addEventListener('storage', onStorage)
    return () => {
      listeners.delete(onChange)
      window.removeEventListener('storage', onStorage)
    }
  },
}

export const mockRepository = repo

/** デモ専用（Supabase 連携時に削除）：クラスメイトの操作をまねて、授業中のログを少しずつ進める */
export function startClassroomDemo(): () => void {
  const timer = window.setInterval(() => {
    const db = read()
    const lesson = db.lessons.find((l) => l.status === 'live')
    if (!lesson || lesson.phase === 'intro' || document.hidden) return
    const movable = db.students
      .filter((s) => !db.joined.includes(s.id) && !STUCK.includes(s.number))
      .map((s) => {
        const cur =
          db.attempts.find((a) => a.lesson_id === lesson.id && a.student_id === s.id) ??
          newAttempt(`${lesson.id}-${s.id}`, s.id, lesson.mission_id, lesson.id, now())
        return advance(cur, lesson.phase, now(), Math.random)
      })
      .filter((a): a is Attempt => a !== null)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
    if (!movable.length) return
    mutate((d) => {
      const ids = new Set(movable.map((a) => a.id))
      d.attempts = [...d.attempts.filter((a) => !ids.has(a.id)), ...movable]
    })
  }, 2500)
  return () => window.clearInterval(timer)
}

export function resetDemo() {
  write(seed())
  listeners.forEach((l) => l())
}
