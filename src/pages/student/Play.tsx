import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, Megaphone } from 'lucide-react'
import { R } from '@/components/common/Furigana'
import { Loading, NotFound } from '@/components/common/States'
import { ChatStep } from '@/components/student/ChatStep'
import { DoubtStep } from '@/components/student/DoubtStep'
import { ExplainStep } from '@/components/student/ExplainStep'
import { ResearchStep } from '@/components/student/ResearchStep'
import { StepBar } from '@/components/student/StepBar'
import { Button } from '@/components/ui/button'
import { useLessons, useMissions, useRepo, useStudentAttempts } from '@/hooks/queries'
import { useSession } from '@/store/session'
import type { LessonPhase } from '@/types/domain'

const CALLS: Record<LessonPhase, string> = {
  intro: '{先生|せんせい}の{話|はなし}を{聞|き}く{時間|じかん}だよ',
  doubt: '{今|いま}は「{疑|うたが}う」{時間|じかん}だよ',
  research: '{今|いま}は「{調|しら}べる」{時間|じかん}だよ',
  explain: '{今|いま}は「{説明|せつめい}する」{時間|じかん}だよ',
  reflect: 'ふり{返|かえ}りの{時間|じかん}だよ。{前|まえ}を{見|み}よう',
}

export default function Play() {
  const { missionId = '' } = useParams()
  const { classId, studentId } = useSession()
  const { data: missions } = useMissions()
  const { data: attempts } = useStudentAttempts(studentId)
  const { data: lessons } = useLessons(classId)
  const { mutate: openAttempt } = useRepo('openAttempt')
  const [attemptId, setAttemptId] = useState<string | null>(null)
  const mission = missions?.find((m) => m.id === missionId)

  useEffect(() => {
    if (mission && studentId) openAttempt([studentId, mission.id], { onSuccess: (a) => setAttemptId(a.id) })
  }, [mission, studentId, openAttempt])

  const attempt = attempts?.find((a) => a.id === attemptId)
  const step = attempt?.current_step
  useEffect(() => void window.scrollTo(0, 0), [step])

  if (missions && !mission) return <NotFound />
  if (!mission || !attempt) return <Loading />
  if (step === 'done') return <Navigate to={`/play/${mission.id}/result`} replace />

  const lesson = lessons?.find((l) => l.id === attempt.lesson_id && l.status === 'live')

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1">
        <Button asChild variant="ghost" size="icon">
          <Link to="/play" aria-label="ミッションえらびにもどる">
            <ArrowLeft className="!size-5" />
          </Link>
        </Button>
        <h1 className="font-round text-xl font-extrabold leading-loose">
          <R>{mission.title}</R>
        </h1>
        {lesson && (
          <p className="ml-auto flex items-center gap-2 rounded-xl bg-sun px-3 py-1 font-bold leading-loose" aria-live="polite">
            <Megaphone className="size-4 shrink-0" />
            <span>
              <R>{CALLS[lesson.phase]}</R>
            </span>
          </p>
        )}
      </div>
      <StepBar step={attempt.current_step} />
      <div className="mt-6">
        {step === 'doubt' && mission.stage === 3 && <ChatStep key={attempt.id} mission={mission} attempt={attempt} />}
        {step === 'doubt' && mission.stage !== 3 && <DoubtStep key={attempt.id} mission={mission} attempt={attempt} />}
        {step === 'research' && <ResearchStep key={attempt.id} mission={mission} attempt={attempt} />}
        {step === 'explain' && <ExplainStep key={attempt.id} mission={mission} attempt={attempt} />}
      </div>
    </div>
  )
}
