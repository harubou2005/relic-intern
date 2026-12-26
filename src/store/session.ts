import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * 端末ごとの状態だけを持つ（サーバーのデータは TanStack Query 側で管理）。
 * studentId / teacher は、Supabase Auth のセッションに置き換える想定。
 */
interface SessionState {
  classId: string | null
  studentId: string | null
  teacherSignedIn: boolean
  furigana: boolean
  /** 電子黒板モード：メニューをかくして大きく表示 */
  boardMode: boolean
  /** 先生画面で児童の名前を番号だけにする */
  hideNames: boolean
  joinClass: (classId: string, studentId: string) => void
  leaveClass: () => void
  setTeacher: (v: boolean) => void
  setFurigana: (v: boolean) => void
  setBoardMode: (v: boolean) => void
  setHideNames: (v: boolean) => void
}

export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      classId: null,
      studentId: null,
      teacherSignedIn: false,
      furigana: true,
      boardMode: false,
      hideNames: false,
      joinClass: (classId, studentId) => set({ classId, studentId }),
      leaveClass: () => set({ classId: null, studentId: null }),
      setTeacher: (teacherSignedIn) => set({ teacherSignedIn, boardMode: false }),
      setFurigana: (furigana) => set({ furigana }),
      setBoardMode: (boardMode) => set({ boardMode }),
      setHideNames: (hideNames) => set({ hideNames }),
    }),
    {
      name: 'sore-honto-session-v1',
      partialize: ({ classId, studentId, teacherSignedIn, furigana, hideNames }) => ({
        classId,
        studentId,
        teacherSignedIn,
        furigana,
        hideNames,
      }),
    },
  ),
)

// 児童用と先生用のタブを並べたとき、古い内容でたがいを上書きしないよう同期する
window.addEventListener('storage', (e) => {
  if (e.key === useSession.persist.getOptions().name) void useSession.persist.rehydrate()
})

/** デモで先生が受け持つクラス。連携後はログイン中の先生の classes から取得する */
export const TEACHER_CLASS_ID = 'class-5-2'
