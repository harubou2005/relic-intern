import { useAnswerKeys, useClassAttempts, useClassInfo, useLessons, useMissions, useStudents } from './queries'
import { TEACHER_CLASS_ID, useSession } from '@/store/session'
import type { Student } from '@/types/domain'

/** 先生画面で共通して使うクラスのデータ。そろうまで null */
export function useTeacherData() {
  const { data: cls } = useClassInfo(TEACHER_CLASS_ID)
  const { data: students } = useStudents(TEACHER_CLASS_ID)
  const { data: lessons } = useLessons(TEACHER_CLASS_ID)
  const { data: attempts } = useClassAttempts(TEACHER_CLASS_ID)
  const { data: missions } = useMissions()
  const { data: keys } = useAnswerKeys()
  if (!cls || !students || !lessons || !attempts || !missions || !keys) return null
  return {
    cls,
    students,
    lessons,
    attempts,
    missions,
    keys,
    live: lessons.find((l) => l.status === 'live') ?? null,
    mission: (id: string) => missions.find((m) => m.id === id)!,
    key: (id: string) => keys.find((k) => k.mission_id === id)!,
    ofLesson: (lessonId: string) => attempts.filter((a) => a.lesson_id === lessonId),
  }
}

/** 児童名の表示。電子黒板に映すときは番号だけにできる */
export function useStudentName() {
  const hide = useSession((s) => s.hideNames)
  return (s: Student) => (hide ? `${s.number}番` : `${s.number} ${s.display_name}`)
}
