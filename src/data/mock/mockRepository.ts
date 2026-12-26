import type { Attempt, Lesson, SchoolClass, Student } from '@/types/domain'
import type { Repository } from '../repository'
import { findAskTopic, findReply } from './aiTopics'
import { ANSWER_KEYS, MISSIONS } from './missions'
import { advance, buildUpTo, newAttempt, seeded } from './simulate'

/**
 * localStorage を簡易DBとして使うモック。
 * storage イベントで別タブにも届くので、児童画面と先生画面を並べて同期を試せる。
 */
const KEY = 'sore-honto-db-v2'
const CLASS_ID = 'class-5-2'
/** デモ用：手が止まっている児童（出席番号） */
const STUCK = [7, 19]

interface Db {
  classes: SchoolClass[]
  students: Student[]
  lessons: Lesson[]
  attempts: Attempt[]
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

export const mockRepository: Repository = {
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
    return MISSIONS
  },
  async listAnswerKeys() {
    return ANSWER_KEYS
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
  async askQuestion(studentId, question) {
    await thinking()
    const topic = findAskTopic(question)
    if (!topic) return null
    return mutate((db) => {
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
  },
  async startChat(studentId, topicId) {
    return mutate((db) => {
      const versions = MISSIONS.filter((m) => m.stage === 3 && m.topic_id === topicId)
      const mine = db.attempts.filter((a) => a.student_id === studentId && versions.some((m) => m.id === a.mission_id))
      const open = mine.find((a) => a.current_step !== 'done')
      if (open) return open
      const fresh = versions.filter((m) => !mine.some((a) => a.mission_id === m.id))
      const pool = fresh.length ? fresh : versions
      const a = newAttempt(newId(), studentId, pool[Math.floor(Math.random() * pool.length)].id, null, now())
      db.attempts.push(a)
      return a
    })
  },
  async sendChat(id, text) {
    await thinking()
    const a = must(read().attempts.find((x) => x.id === id), '記録')
    const mission = MISSIONS.find((m) => m.id === a.mission_id)!
    const reply = findReply(mission, text, a.chat.map((c) => c.segment_id))
    if (!reply) return false
    patchAttempt(id, (x) => void x.chat.push({ segment_id: reply.id, text }))
    return true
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
