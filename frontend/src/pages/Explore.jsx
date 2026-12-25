import { useState } from 'react'
import { Link, Navigate, useSearchParams, useParams } from 'react-router-dom'
import { ArrowLeft, GitCompareArrows, Search } from 'lucide-react'
import { catalogue, interests, scoreCareer } from '../utils/recommend'
import { generateRoadmap } from '../utils/roadmap'
import FeatureCard, { RoleIcon } from '../components/FeatureCard'
import RoleDetails, { Tags } from '../components/RoleDetails'

export function Explore({ profile }) {
  const [query, setQuery] = useState('')
  const [area, setArea] = useState('')
  const results = catalogue.filter(c => (!area || c.interest === area)
    && [c.title, c.category, c.interest, ...c.skills].some(s => s.toLowerCase().includes(query.trim().toLowerCase())))
  return <section className="wrap page">
    <div className="row section-head">
      <h1>Explore careers</h1>
      <Link className="btn" to="/compare"><GitCompareArrows /> Compare careers</Link>
    </div>
    <div className="filters">
      <label className="search"><Search /><input type="search" placeholder="Search careers or skills" aria-label="Search careers or skills" value={query} onChange={e => setQuery(e.target.value)} /></label>
      <select aria-label="Filter by area" value={area} onChange={e => setArea(e.target.value)}>
        <option value="">All areas</option>{interests.map(a => <option key={a}>{a}</option>)}
      </select>
    </div>
    <p role="status">{results.length} {results.length === 1 ? 'career' : 'careers'} found</p>
    <div className="card-grid">{results.map(c => <FeatureCard key={c.id} role={c} score={profile ? scoreCareer(c, profile).score : undefined} />)}</div>
    {!results.length && <button className="btn" onClick={() => { setArea(''); setQuery('') }}>Clear filters</button>}
  </section>
}

export function Career(props) {
  const { id } = useParams()
  const role = catalogue.find(c => String(c.id) === id)
  if (!role) return <Navigate replace to="/explore" />
  return <section className="wrap page narrow">
    <Link className="text-link" to="/explore"><ArrowLeft /> Explore careers</Link>
    <h1 className="sr-only">{role.title}</h1>
    <RoleDetails role={role} {...props} />
    {!props.profile && <p>Want a match score? <Link to="/form" className="text-link">Take the assessment</Link></p>}
  </section>
}

export function Compare({ profile, matches, choose }) {
  const [params, setParams] = useSearchParams()
  const find = side => catalogue.find(c => c.id === Number(params.get(side)))
  const left = find('left') || matches[0] || catalogue[0]
  const right = [find('right'), ...matches, ...catalogue].find(c => c && c.id !== left.id)
  const pair = [left, right]
  function change(side, id) {
    setParams({ left: left.id, right: right.id, [side]: id }, { replace: true })
  }
  return <section className="wrap page">
    <h1>Compare careers</h1>
    <p>Choose two paths to compare at {profile?.hours ?? 5} hours a week. {!profile && <Link className="text-link" to="/form">Add your profile for match scores</Link>}</p>
    <div className="two compare">
      {pair.map((c, i) => {
        const side = i === 0 ? 'left' : 'right'
        const score = profile && scoreCareer(c, profile)
        return <article key={side} className="panel">
          <div className="inline"><RoleIcon role={c} />
            <select aria-label={'Career ' + (i + 1)} value={c.id} onChange={e => change(side, e.target.value)}>
              {catalogue.map(item => <option key={item.id} value={item.id} disabled={item.id === pair[1-i].id}>{item.title}</option>)}
            </select>
          </div>
          <p>{c.description}</p>
          {score && <h2>{score.score}% match</h2>}
          <h3>{score ? 'Key skills · check marks show yours' : 'Key skills'}</h3>
          <Tags values={c.skills} known={score?.known} />
          <h3>Suggested project</h3><p>{c.project}</p>
          <p>About {generateRoadmap(c, profile).at(-1).week} weeks with practice</p>
          <div className="actions"><button className="btn primary" onClick={() => choose(c)}>Choose this path</button>
            <Link className="text-link" to={'/career/' + c.id}>View details</Link></div>
        </article>
      })}
    </div>
  </section>
}
