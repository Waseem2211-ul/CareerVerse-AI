import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Download, PencilLine, ArrowRight } from 'lucide-react'
import RoleDetails from '../components/RoleDetails'
import { RoleIcon } from '../components/FeatureCard'

export function Empty({ report = false }) {
  return <section className="wrap page narrow">
    <h1>{report ? 'Get your career report' : 'Build your learning plan'}</h1>
    <p>Tell us what you enjoy and how much time you have. We’ll suggest careers and a project you can work on each week.</p>
    <div className="actions"><Link to="/form" className="btn primary">Start assessment <ArrowRight /></Link>
      <Link to="/explore" className="btn">Explore careers</Link></div>
  </section>
}

export default function ResultPage(props) {
  const { matches, profile, progress, role } = props
  const [, setParams] = useSearchParams()
  const [exportState, setExportState] = useState('')
  if (!matches.length) return <Empty report />
  async function download() {
    setExportState('busy')
    try {
      const { generateCareerPDF } = await import('../utils/generatePDF')
      generateCareerPDF(profile, matches, role, progress[role.id] || [])
      setExportState('')
    } catch {
      setExportState('error')
    }
  }

  return <section className="wrap page">
    <div className="row section-head">
      <h1>Your career report</h1>
      <div className="actions">
        <Link className="text-link" to="/form"><PencilLine /> Edit profile</Link>
        <button className="btn" onClick={download} disabled={exportState === 'busy'}><Download />{exportState === 'busy' ? 'Preparing…' : 'Download PDF'}</button>
      </div>
    </div>
    {exportState === 'error' && <p role="alert">Couldn’t export the report. Please reload and try again.</p>}
    <div className="split report">
      <aside>
        <h2>Top matches</h2>
        <p>Choose a career to see its details and export its plan.</p>
        {matches.map(c => <button key={c.id} className="match" aria-pressed={role.id === c.id} onClick={() => setParams({ role: c.id }, { replace: true })}>
          <RoleIcon role={c} /><span>{c.title}</span><strong>{c.score}%</strong>
        </button>)}
        <details><summary>How scoring works</summary>
          <p>Each selected interest gives its related roles 50 points. Skills add up to 40 based on the fraction you selected. A matching work style adds 10.</p>
          <p>We show up to five careers with a shared interest or skill. Equal scores favour more shared skills, then catalogue order. Scores describe profile overlap, not hiring odds.</p>
        </details>
        <Link to="/dashboard" className="text-link">Go to my dashboard <ArrowRight /></Link>
      </aside>
      <RoleDetails key={role.id} {...props} alternate={matches.find(c => c.id !== role.id)} />
    </div>
  </section>
}
