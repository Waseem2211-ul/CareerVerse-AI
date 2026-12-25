import { Link } from 'react-router-dom'
import { Check, PencilLine, Sparkles, ArrowUpRight } from 'lucide-react'
import { generateRoadmap } from '../utils/roadmap'
import { scoreCareer } from '../utils/recommend'
import { Empty } from './ResultPage'
import { RoleIcon } from '../components/FeatureCard'
import { Education } from '../components/RoleDetails'

export default function Dashboard({ goal, progress, profile, ask, clear, toggleTask }) {
  if (!goal) return <Empty />
  const tasks = generateRoadmap(goal, profile)
  const done = progress[goal.id] || []
  const count = tasks.filter(t => done.includes(t.id)).length
  const score = profile && scoreCareer(goal, profile)
  return <section className="wrap page">
    <div className="row section-head">
      <h1>{profile?.name ? 'Welcome, ' + profile.name : 'My dashboard'}</h1>
      <div className="actions">
        <Link className="text-link" to="/form"><PencilLine /> {profile ? 'Edit profile' : 'Take assessment'}</Link>
        {profile && <Link className="btn" to="/result">My report <ArrowUpRight /></Link>}
      </div>
    </div>
    <div className="split">
      <aside>
        <div className="panel">
          <div className="row"><RoleIcon role={goal} />{score && <strong className="fit">{score.score}% match</strong>}</div>
          <h2>{goal.title}</h2>
          <p>{goal.project}</p>
          <Link to={'/career/' + goal.id} className="text-link">Career details <ArrowUpRight /></Link>
          <hr />
          <h3>{count === tasks.length ? 'Plan complete!' : Math.round(count / tasks.length * 100) + '% complete'}</h3>
          <progress max={tasks.length} value={count} aria-label="Plan progress" />
          <p aria-live="polite">{count} of {tasks.length} tasks done</p>
          <button className="btn" onClick={() => ask(goal)}><Sparkles /> Open guide</button>
        </div>
        <Link to="/explore" className="text-link">Change career goal <ArrowUpRight /></Link>
        <small>Progress is kept separately for each career in this browser.</small>
      </aside>
      <article className="panel timeline">
        <h2>Your learning plan</h2>
        <p>About {tasks.at(-1).week} weeks at {profile?.hours ?? 5} hours per week. Tick each task when you finish.</p>
        {tasks.map(t => <label className="task" key={t.id}>
          <input type="checkbox" checked={done.includes(t.id)} onChange={() => toggleTask(t.id)} />
          <span className="box"><Check size={15} /></span>
          <span>
            <small>By week {t.week} · {t.effort} hours</small>
            <strong>{t.title}</strong>
            <span>{t.detail}</span>
          </span>
        </label>)}
        <Education role={goal} />
      </article>
    </div>
    <button className="text-link reset" onClick={clear}>Clear profile and all progress</button>
  </section>
}
