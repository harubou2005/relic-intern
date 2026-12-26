import { Link, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { BookMarked, LogOut, UserRound } from 'lucide-react'
import { R } from '@/components/common/Furigana'
import { Logo } from '@/components/common/Logo'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { FuriganaSwitch } from '@/components/student/FuriganaSwitch'
import { useStudents } from '@/hooks/queries'
import { useSession } from '@/store/session'

export default function StudentLayout() {
  const { classId, studentId, leaveClass } = useSession()
  const { data: students } = useStudents(classId)
  const navigate = useNavigate()
  if (!classId || !studentId) return <Navigate to="/join" replace />
  const me = students?.find((s) => s.id === studentId)

  return (
    <div className="min-h-dvh bg-notebook text-ink">
      <header className="border-b-2 border-ink/10 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4">
          <Logo to="/play" className="mr-auto max-sm:text-sm [&_img]:max-sm:size-7" />
          <FuriganaSwitch />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="px-2 max-sm:[&_svg]:hidden">
                <UserRound />
                <span className="max-w-20 truncate">{me?.display_name}</span>
                <span className="sr-only">のメニュー</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link to="/play/notebook">
                  <BookMarked />
                  見ぬきノート
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => {
                  leaveClass()
                  navigate('/')
                }}
              >
                <LogOut />
                <span>
                  <R>{'クラスから{出|で}る'}</R>
                </span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 pb-24 pt-6 sm:pt-8">
        <Outlet />
      </main>
    </div>
  )
}
