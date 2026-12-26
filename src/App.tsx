import { lazy, Suspense, useEffect } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { Toaster } from 'sonner'
import { Loading, NotFound } from '@/components/common/States'
import { useLiveSync } from '@/hooks/queries'
import StudentLayout from '@/layouts/StudentLayout'
import Landing from '@/pages/Landing'
import Join from '@/pages/student/Join'
import StudentHome from '@/pages/student/Home'
import Ask from '@/pages/student/Ask'
import ChatTopics from '@/pages/student/ChatTopics'
import Play from '@/pages/student/Play'
import Result from '@/pages/student/Result'
import Notebook from '@/pages/student/Notebook'

// 児童の端末に先生用画面のコードを読み込ませない
const TeacherLogin = lazy(() => import('@/pages/teacher/Login'))
const TeacherLayout = lazy(() => import('@/layouts/TeacherLayout'))
const TeacherHome = lazy(() => import('@/pages/teacher/Home'))
const LessonLive = lazy(() => import('@/pages/teacher/LessonLive'))
const Review = lazy(() => import('@/pages/teacher/Review'))
const Students = lazy(() => import('@/pages/teacher/Students'))
const StudentDetail = lazy(() => import('@/pages/teacher/StudentDetail'))
const Missions = lazy(() => import('@/pages/teacher/Missions'))

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
})

function RouteEffects() {
  useLiveSync()
  const { pathname } = useLocation()
  useEffect(() => void window.scrollTo(0, 0), [pathname])
  return null
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <RouteEffects />
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/join" element={<Join />} />
            <Route path="/play" element={<StudentLayout />}>
              <Route index element={<StudentHome />} />
              <Route path="notebook" element={<Notebook />} />
              <Route path="ask" element={<Ask />} />
              <Route path="chat" element={<ChatTopics />} />
              <Route path=":missionId" element={<Play />} />
              <Route path=":missionId/result" element={<Result />} />
            </Route>
            <Route path="/teacher/login" element={<TeacherLogin />} />
            <Route path="/teacher" element={<TeacherLayout />}>
              <Route index element={<TeacherHome />} />
              <Route path="lesson" element={<LessonLive />} />
              <Route path="review" element={<Review />} />
              <Route path="review/:lessonId" element={<Review />} />
              <Route path="students" element={<Students />} />
              <Route path="students/:studentId" element={<StudentDetail />} />
              <Route path="missions" element={<Missions />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
        <Toaster position="top-center" richColors />
      </BrowserRouter>
    </QueryClientProvider>
  )
}
