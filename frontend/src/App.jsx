import { lazy, Suspense, useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import StudentForm from './pages/StudentForm'
import ResultPage from './pages/ResultPage'
import Dashboard from './pages/Dashboard'
import { Explore, Compare, Career } from './pages/Explore'
import { catalogue, rankCareers } from './utils/recommend'
import { empty, key, loadWorkspace } from './utils/storage'
import './App.css'

const AIChat = lazy(() => import('./components/AIChat'))

function Workspace() {
  const [data, setData] = useState(loadWorkspace)
  const [unsaved, setUnsaved] = useState(false)
  const [mentor, setMentor] = useState(null)
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const matches = rankCareers(data.profile)
  const goal = catalogue.find(c => c.id === data.goal)
  const current = catalogue.find(c => pathname === '/career/' + c.id)
  const reportId = Number(new URLSearchParams(search).get('role'))
  const selected = matches.find(c => c.id === reportId) || matches[0]
  const suggested = current || (pathname === '/result' ? selected : goal) || matches[0]
  const ask = (role = suggested) => setMentor({ role })

  useEffect(() => {
    window.scrollTo(0, 0)
    document.title = (document.querySelector('main h1')?.innerText.replace(/\n/g, ' ') || 'Home') + ' · CareerVerse AI'
    document.querySelector('main')?.focus({ preventScroll: true })
  }, [pathname])

  function save(next) {
    setData(next)
    try {
      if (next === empty) localStorage.removeItem(key)
      else localStorage.setItem(key, JSON.stringify(next))
      setUnsaved(false)
    } catch {
      setUnsaved(true)
    }
  }

  function choose(role) {
    save({ ...data, goal: role.id })
    navigate('/dashboard')
  }

  function assess(profile) {
    const best = rankCareers(profile)[0]
    save({ ...data, profile, goal: data.goal ?? best.id })
    navigate('/result')
  }

  function toggleTask(id) {
    const done = data.progress[goal.id] || []
    const next = done.includes(id) ? done.filter(v => v !== id) : [...done, id]
    save({ ...data, progress: { ...data.progress, [goal.id]: next } })
  }

  function clear() {
    if (window.confirm('Clear your profile and progress for every career on this browser?')) {
      save(empty)
      navigate('/')
    }
  }

  const workspace = { ...data, matches, goal, ask, choose }
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <Navbar onAsk={() => ask()} />
    {unsaved && <p role="alert" className="warning">Browser storage is unavailable. Changes may be lost on reload.</p>}
    <main tabIndex={-1} id="main">
      <Routes>
        <Route path="/" element={<Home {...workspace} />} />
        <Route path="/explore" element={<Explore {...workspace} />} />
        <Route path="/career/:id" element={<Career {...workspace} />} />
        <Route path="/compare" element={<Compare {...workspace} />} />
        <Route path="/form" element={<StudentForm profile={data.profile} onSubmit={assess} />} />
        <Route path="/result" element={<ResultPage {...workspace} role={selected} />} />
        <Route path="/dashboard" element={<Dashboard {...workspace} toggleTask={toggleTask} clear={clear} />} />
        <Route path="*" element={<Navigate replace to="/" />} />
      </Routes>
    </main>
    <footer className="wrap"><span>© 2026 CareerVerse AI</span><span>Built by Mohammed Waseem</span>
      {data.profile && <Link to="/result">My report</Link>}
    </footer>
    {mentor && <Suspense fallback={<div className="loading" role="status">Opening mentor…</div>}>
      <AIChat role={mentor.role} profile={data.profile} completed={data.progress[mentor.role?.id]} onClose={() => setMentor(null)} />
    </Suspense>}
  </>
}

export default function App() {
  return <BrowserRouter><Workspace /></BrowserRouter>
}
