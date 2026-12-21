import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ProgressProvider } from './store'
import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { Pronunciation } from './pages/Pronunciation'
import { Study } from './pages/Study'
import { Quiz } from './pages/Quiz'
import { DialogueDetail, DialogueList } from './pages/Dialogues'
import { Dictionary } from './pages/Dictionary'
import { Settings } from './pages/Settings'
import { Stats } from './pages/Stats'
import { Onboarding } from './pages/Onboarding'
import { TeacherPage } from './pages/Teacher'
import { Roadmap } from './pages/Roadmap'
import { Exam } from './pages/Exam'
import { RoleplayList, RoleplayPlay } from './pages/Roleplay'
import { Translate } from './pages/Translate'

export default function App() {
  return (
    <ProgressProvider>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="pronunciation" element={<Pronunciation />} />
            <Route path="study" element={<Study />} />
            <Route path="quiz" element={<Quiz />} />
            <Route path="dialogues" element={<DialogueList />} />
            <Route path="dialogues/:id" element={<DialogueDetail />} />
            <Route path="dictionary" element={<Dictionary />} />
            <Route path="settings" element={<Settings />} />
            <Route path="stats" element={<Stats />} />
            <Route path="onboarding" element={<Onboarding />} />
            <Route path="teacher" element={<TeacherPage />} />
            <Route path="roadmap" element={<Roadmap />} />
            <Route path="more" element={<Navigate to="/" replace />} />
            <Route path="exam" element={<Exam />} />
            <Route path="missions" element={<RoleplayList />} />
            <Route path="missions/:id" element={<RoleplayPlay />} />
            <Route path="translate" element={<Translate />} />
            <Route path="roleplay" element={<Navigate to="/missions" replace />} />
            <Route path="*" element={<Home />} />
          </Route>
        </Routes>
      </HashRouter>
    </ProgressProvider>
  )
}
