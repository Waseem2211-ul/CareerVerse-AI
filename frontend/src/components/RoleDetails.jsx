import { Link } from 'react-router-dom'
import { ArrowRight, Check, GraduationCap, GitCompareArrows, Sparkles } from 'lucide-react'
import { generateCollegeInfo } from '../utils/college'
import { generateRoadmap } from '../utils/roadmap'
import { scoreCareer } from '../utils/recommend'
import { RoleIcon } from './FeatureCard'

export function Tags({ values, known = [] }) {
  return <div className="tags">{values.map(s =>
    <span key={s} className={known.includes(s) ? 'known' : ''}>
      {known.includes(s) && <Check size={14} aria-label="Selected" />}{s}
    </span>)}</div>
}

export function Education({ role }) {
  const info = generateCollegeInfo(role)
  return <details>
    <summary><GraduationCap size={20} /> Study options in India</summary>
    <p>Institutions to research include {info.colleges.join(', ')}.</p>
    <p>Explore exams such as {info.exams.join(', ')}. Check each programme’s level, eligibility, dates and admission route on its official site.</p>
    <p>Preparation topics include {info.preparation.join(', ')}.</p>
  </details>
}

export function Indicators({ role }) {
  return <details>
    <summary>Salary and demand examples</summary>
    <p>{role.salary ? role.salary + ' · ' + role.demand + ' demand' : 'No estimates available for this role.'}</p>
    <small>Illustrative catalogue figures in lakhs per year. Actual pay and demand vary by employer, location and experience.</small>
  </details>
}

export default function RoleDetails({ role, profile, ask, choose, goal, alternate }) {
  const score = profile && scoreCareer(role, profile)
  const tasks = generateRoadmap(role, profile)
  const active = goal?.id === role.id
  return <article className="panel role-details">
    <div className="inline"><RoleIcon role={role} /><div><small>{role.interest}</small><h2>{role.title}</h2></div></div>
    <p>{role.description}</p>
    {score && <section className="breakdown">
      <div className="row"><h3>Match breakdown</h3><strong>{score.score}%</strong></div>
      {Object.entries(score.points).map(([field, value], i) => {
        const total = [50,40,10][i]
        return <div key={field} className="meter">
          <span>{['Interests', 'Skills', 'Work style'][i]}</span>
          <progress value={value} max={total} aria-label={field} />
          <span>{value} / {total}</span>
        </div>
      })}
      <small>{role.interest} · {role.style} work · {score.known.length} of {role.skills.length} skills selected</small>
    </section>}
    <h3>{score ? 'Skills to practise' : 'Key skills'}</h3>
    {score?.gaps.length === 0 ? <p>You selected all the core skills. Try the project next.</p> : <Tags values={score?.gaps ?? role.skills} />}
    {!!score?.known.length && <><h3>Skills you selected</h3><Tags values={score.known} known={score.known} /></>}
    <div className="project"><span className="eyebrow">Portfolio project</span>
      <h3>{role.project}</h3>
      <p>{role.check}</p>
      <small>About {tasks.at(-1).week} weeks including practice at {profile?.hours ?? 5} hours per week</small>
    </div>
    <div className="actions">
      <button className="btn primary" onClick={() => choose(role)}>{active ? 'Open my plan' : 'Make this my goal'} <ArrowRight /></button>
      <Link className="btn" to={'/compare?left=' + role.id + (alternate ? '&right=' + alternate.id : '')}><GitCompareArrows /> Compare</Link>
      <button className="text-link" onClick={() => ask(role)}><Sparkles /> Open guide</button>
    </div>
    <details><summary>Suggested courses and topics</summary><ul>{role.courses.map(c => <li key={c}>{c}</li>)}</ul></details>
    <Education role={role} />
    <Indicators role={role} />
  </article>
}
