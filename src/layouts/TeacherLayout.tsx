import { useEffect } from 'react'
import { Link, Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { ClipboardList, House, Library, LogOut, Menu, MessagesSquare, Minimize2, MonitorUp, Presentation, RotateCcw } from 'lucide-react'
import { Logo } from '@/components/common/Logo'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Label, Switch } from '@/components/ui/form-controls'
import { resetDemo, startClassroomDemo } from '@/data/mock/mockRepository'
import { useClassInfo } from '@/hooks/queries'
import { cn } from '@/lib/utils'
import { TEACHER_CLASS_ID, useSession } from '@/store/session'

const NAV = [
  { to: '/teacher', label: 'ホーム', icon: House, end: true },
  { to: '/teacher/lesson', label: '授業', icon: Presentation },
  { to: '/teacher/review', label: 'ふり返り', icon: MessagesSquare },
  { to: '/teacher/students', label: '児童の記録', icon: ClipboardList },
  { to: '/teacher/missions', label: '教材', icon: Library },
]

export default function TeacherLayout() {
  const { teacherSignedIn, setTeacher, boardMode, setBoardMode, hideNames, setHideNames } = useSession()
  const { data: cls } = useClassInfo(TEACHER_CLASS_ID)
  const navigate = useNavigate()

  // デモ：クラスメイトの操作を再現（Supabase 連携時に削除）
  useEffect(() => (teacherSignedIn ? startClassroomDemo() : undefined), [teacherSignedIn])

  // 電子黒板モード：文字を約1.2倍にして全画面表示
  useEffect(() => {
    const root = document.documentElement
    root.style.fontSize = boardMode ? 'clamp(16px, 1.45vw, 26px)' : ''
    return () => void (root.style.fontSize = '')
  }, [boardMode])
  useEffect(() => {
    const onChange = () => !document.fullscreenElement && setBoardMode(false)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [setBoardMode])

  function toggleBoard() {
    if (boardMode) {
      if (document.fullscreenElement) void document.exitFullscreen()
      setBoardMode(false)
    } else {
      setBoardMode(true)
      // 全画面に対応していない端末（iPhone など）では、メニューをかくすだけにする
      document.documentElement.requestFullscreen?.().catch(() => undefined)
    }
  }

  if (!teacherSignedIn) return <Navigate to="/teacher/login" replace />

  return (
    <div className={cn('min-h-dvh', !boardMode && 'pb-20 lg:pb-0 lg:pl-56')}>
      {!boardMode && (
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-56 flex-col bg-board p-4 text-white lg:flex">
          <Logo to="/teacher" className="px-1" />
          <p className="mt-5 px-3 text-sm text-white/85">{cls?.name}</p>
          <nav className="mt-2 grid gap-1" aria-label="メインメニュー">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-12 items-center gap-3 rounded-lg px-3 font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sun',
                    isActive ? 'bg-white text-board' : 'hover:bg-board-deep',
                  )
                }
              >
                <n.icon className="size-5" />
                {n.label}
              </NavLink>
            ))}
          </nav>
        </aside>
      )}

      <header className="sticky top-0 z-20 border-b bg-white">
        <div className="flex min-h-16 items-center gap-2 px-4 lg:px-8">
          <Logo to="/teacher" className={cn('mr-auto max-sm:text-base', !boardMode && 'lg:hidden')} />
          <div className={cn('flex items-center gap-2 max-sm:hidden', !boardMode && 'lg:ml-auto')}>
            <Label htmlFor="hide-names">名前をかくす</Label>
            <Switch id="hide-names" checked={hideNames} onCheckedChange={setHideNames} />
          </div>
          <Button variant="outline" onClick={toggleBoard} className="sm:ml-2">
            {boardMode ? <Minimize2 /> : <MonitorUp />}
            {boardMode ? (
              '元にもどす'
            ) : (
              <span className="whitespace-nowrap">
                <span className="max-sm:sr-only">電子黒板に</span>映す
              </span>
            )}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="メニュー">
                <Menu className="!size-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem className="sm:hidden" onSelect={() => setHideNames(!hideNames)}>
                {hideNames ? '名前を表示する' : '名前をかくす'}
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/join">児童の画面を開く</Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => {
                  resetDemo()
                  toast.success('デモデータを最初の状態にもどしました')
                }}
              >
                <RotateCcw />
                デモデータを初期化
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={() => {
                  setTeacher(false)
                  navigate('/')
                }}
              >
                <LogOut />
                ログアウト
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <main className={cn('mx-auto px-4 py-6 lg:px-8 lg:py-8', boardMode ? 'max-w-none' : 'max-w-7xl')}>
        <Outlet />
      </main>

      {!boardMode && (
        <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-white pb-[env(safe-area-inset-bottom)] lg:hidden" aria-label="メインメニュー">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                cn(
                  'flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-bold',
                  isActive ? 'bg-board text-white' : 'text-muted-foreground',
                )
              }
            >
              <n.icon className="size-5" />
              {n.label}
            </NavLink>
          ))}
        </nav>
      )}
    </div>
  )
}
