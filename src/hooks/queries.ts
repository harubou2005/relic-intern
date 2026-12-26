import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { repository } from '@/data'
import type { Repository } from '@/data/repository'

export const useClassInfo = (classId: string | null) =>
  useQuery({ queryKey: ['class', classId], queryFn: () => repository.getClass(classId!), enabled: !!classId })
export const useStudents = (classId: string | null) =>
  useQuery({ queryKey: ['students', classId], queryFn: () => repository.listStudents(classId!), enabled: !!classId })
export const useAiReady = () =>
  useQuery({ queryKey: ['ai-ready'], queryFn: repository.isAiReady, staleTime: Infinity })
export const useMissions = () =>
  useQuery({ queryKey: ['missions'], queryFn: repository.listMissions, staleTime: Infinity })
/** 正解データ。児童画面では提出後（enabled）になってから読み込む */
export const useAnswerKeys = (enabled = true) =>
  useQuery({ queryKey: ['answer-keys'], queryFn: repository.listAnswerKeys, staleTime: Infinity, enabled })
export const useLessons = (classId: string | null) =>
  useQuery({ queryKey: ['lessons', classId], queryFn: () => repository.listLessons(classId!), enabled: !!classId })
export const useClassAttempts = (classId: string | null) =>
  useQuery({
    queryKey: ['attempts', 'class', classId],
    queryFn: () => repository.listClassAttempts(classId!),
    enabled: !!classId,
  })
export const useStudentAttempts = (studentId: string | null) =>
  useQuery({
    queryKey: ['attempts', 'student', studentId],
    queryFn: () => repository.listStudentAttempts(studentId!),
    enabled: !!studentId,
  })

/** データの変更（別タブ・別端末をふくむ）を画面に反映する */
export function useLiveSync() {
  const qc = useQueryClient()
  useEffect(
    () =>
      repository.subscribe(() => {
        // 記録が指す教材を先に読み直す
        void qc.invalidateQueries({ queryKey: ['missions'] })
        void qc.invalidateQueries({ queryKey: ['answer-keys'] })
        void qc.invalidateQueries({ queryKey: ['attempts'] })
        void qc.invalidateQueries({ queryKey: ['lessons'] })
      }),
    [qc],
  )
}

type Method = {
  [K in keyof Repository]: Repository[K] extends (...a: never[]) => Promise<unknown> ? K : never
}[keyof Repository]

/** 書き込み用。例：const save = useRepo('saveDoubts'); await save.mutateAsync([id, doubts]) */
export function useRepo<K extends Method>(method: K) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (args: Parameters<Repository[K]>) =>
      (repository[method] as (...a: Parameters<Repository[K]>) => ReturnType<Repository[K]>)(...args) as Promise<
        Awaited<ReturnType<Repository[K]>>
      >,
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['missions'] }),
        qc.invalidateQueries({ queryKey: ['attempts'] }),
        qc.invalidateQueries({ queryKey: ['lessons'] }),
      ])
    },
    onError: () => toast.error('うまくいきませんでした。もう一度ためしてください。'),
  })
}
