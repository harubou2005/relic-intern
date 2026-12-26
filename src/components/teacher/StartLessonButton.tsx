import { useNavigate } from 'react-router-dom'
import { Play } from 'lucide-react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { useRepo } from '@/hooks/queries'
import { plain } from '@/lib/furigana'
import { TEACHER_CLASS_ID } from '@/store/session'
import type { Mission } from '@/types/domain'

export function StartLessonButton({ mission, hasLive }: { mission: Mission; hasLive: boolean }) {
  const start = useRepo('startLesson')
  const navigate = useNavigate()
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button>
          <Play />
          授業をはじめる
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>「{plain(mission.title)}」の授業をはじめますか？</AlertDialogTitle>
        <AlertDialogDescription>
          {hasLive ? 'いま進行中の授業は終了します（記録は残ります）。' : ''}
          児童の画面に「今日の授業のミッション」として表示されます。
        </AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel>やめる</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => start.mutate([TEACHER_CLASS_ID, mission.id], { onSuccess: () => navigate('/teacher/lesson') })}
          >
            はじめる
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
