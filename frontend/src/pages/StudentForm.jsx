import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Plus, Search } from 'lucide-react'
import { catalogue, interests, skills, styles, levels, hours } from '../utils/recommend'
import { RoleIcon } from '../components/FeatureCard'

const initial = { name: '', interests: [], skills: [], style: '', level: levels[0], hours: 5 }
const steps = [
  ['What interests you?', 'Pick one or more areas you’d like to explore.'],
  ['What have you tried?', 'Choose skills you’ve practised. You can skip this step if you’re just starting out.'],
  ['How do you like to work?', 'Your work style helps rank careers. Experience and weekly time shape your plan.'],
]
const descriptions = {
  Analytical: 'Find patterns in data',
  Creative: 'Design new experiences',
  Technical: 'Build and fix systems',
  Leadership: 'Guide a team or project',
}

export default function StudentForm({ profile, onSubmit }) {
  const [step, setStep] = useState(0)
  const [draft, setDraft] = useState(profile || initial)
  const [search, setSearch] = useState('')
  const [all, setAll] = useState(false)
  const heading = useRef(null)

  function changeStep(next) {
    setStep(next)
    window.scrollTo(0, 0)
    heading.current.focus({ preventScroll: true })
  }

  function update(field, value) {
    setDraft(prev => ({ ...prev, [field]: value }))
  }

  function toggle(field, item) {
    const selected = draft[field]
    update(field, selected.includes(item) ? selected.filter(v => v !== item) : [...selected, item])
  }

  const relevant = catalogue.filter(c => draft.interests.includes(c.interest)).flatMap(c => c.skills)
  const query = search.trim().toLowerCase()
  const visible = query ? skills.filter(s => s.toLowerCase().includes(query))
    : all ? skills : skills.filter(s => relevant.includes(s) || draft.skills.includes(s))

  const disabled = step === 0 && !draft.interests.length || step === 2 && !draft.style

  return <section className="wrap page assessment">
    <div className="row"><span className="eyebrow">Career assessment</span><span>Step {step + 1} of 3</span></div>
    <div className="steps" aria-hidden="true">{steps.map(([name], i) => <i className={i <= step ? 'filled' : ''} key={name} />)}</div>
    <h1 ref={heading} tabIndex={-1}>{steps[step][0]}</h1>
    <p>{steps[step][1]}</p>
    {step === 0 && <div className="choices">
      {interests.map(value => <button key={value} aria-pressed={draft.interests.includes(value)} onClick={() => toggle('interests', value)}>
        <RoleIcon role={catalogue.find(c => c.interest === value)} /> {value}
        {draft.interests.includes(value) && <Check size={17} />}
      </button>)}
    </div>}
    {step === 1 && <>
      <label className="search"><Search /><input type="search" aria-label="Search all skills" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search all skills" /></label>
      <div className="row">
        <strong>{draft.skills.length} selected</strong>
        {!query && <button className="text-link" onClick={() => setAll(!all)}>{all ? 'Show related skills' : 'Show all skills'}</button>}
      </div>
      <div className="tags pick">
        {visible.map(skill => {
          const active = draft.skills.includes(skill)
          return <button key={skill} aria-pressed={active} onClick={() => toggle('skills', skill)}>
            {active ? <Check size={16} /> : <Plus size={16} />}{skill}
          </button>
        })}
        {!visible.length && <p>No matching skills. Try a different search.</p>}
      </div>
    </>}
    {step === 2 && <>
      <div className="choices two">
        {styles.map(style => <button key={style} aria-pressed={draft.style === style} onClick={() => update('style', style)}>
          <span>{style}<small>{descriptions[style]}</small></span>{draft.style === style && <Check size={17} />}
        </button>)}
      </div>
      <div className="three">
        <label>Experience<select value={draft.level} onChange={e => update('level', e.target.value)}>{levels.map(l => <option key={l}>{l}</option>)}</select></label>
        <label>Study time<select value={draft.hours} onChange={e => update('hours', Number(e.target.value))}>{hours.map(h => <option value={h} key={h}>{h} hours / week</option>)}</select></label>
        <label>First name (optional)<input value={draft.name} onChange={e => update('name', e.target.value)} maxLength={50} placeholder="Your name" /></label>
      </div>
    </>}
    <div className="row form-actions">
      {step === 0 ? <small>Saved on this browser when you finish.</small> :
        <button className="text-link" onClick={() => changeStep(step - 1)}><ArrowLeft /> Back</button>}
      <button className="btn primary" disabled={disabled}
        onClick={() => step < 2 ? changeStep(step + 1) : onSubmit({ ...draft, name: draft.name.trim() })}>
        {step === 2 ? 'See my matches' : step === 1 && !draft.skills.length ? 'Skip for now' : 'Continue'} <ArrowRight />
      </button>
    </div>
  </section>
}
