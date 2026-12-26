import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Logo } from '@/components/common/Logo'
import { Button } from '@/components/ui/button'
import { Input, Label } from '@/components/ui/form-controls'
import { useSession } from '@/store/session'

export default function TeacherLogin() {
  const setTeacher = useSession((s) => s.setTeacher)
  const navigate = useNavigate()
  function onSubmit(e: FormEvent) {
    e.preventDefault()
    setTeacher(true)
    navigate('/teacher')
  }
  return (
    <main className="grid min-h-dvh place-items-center bg-board p-5">
      <form onSubmit={onSubmit} className="w-full max-w-md rounded-2xl bg-white p-7 sm:p-9">
        <Logo />
        <h1 className="mt-5 text-2xl font-bold">先生用ログイン</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          体験版です。入力内容は送信も保存もされません。そのまま「ログイン」を押すと、サンプルのクラスが開きます。
        </p>
        <div className="mt-6 grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="email">メールアドレス</Label>
            <Input id="email" type="email" autoComplete="off" defaultValue="sensei@example.com" />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="password">パスワード</Label>
            <Input id="password" type="password" autoComplete="off" defaultValue="demo-demo" />
          </div>
          <Button type="submit" size="lg">
            ログイン
          </Button>
        </div>
      </form>
    </main>
  )
}
