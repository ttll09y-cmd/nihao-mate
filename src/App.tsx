import { HashRouter, Route, Routes } from 'react-router-dom'
import { ProgressProvider } from './store'
import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { Pronunciation } from './pages/Pronunciation'
import { Study } from './pages/Study'
import { Quiz } from './pages/Quiz'
import { DialogueDetail, DialogueList } from './pages/Dialogues'
import { Dictionary } from './pages/Dictionary'
import { Settings } from './pages/Settings'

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
            <Route path="*" element={<Home />} />
          </Route>
        </Routes>
      </HashRouter>
    </ProgressProvider>
  )
}
