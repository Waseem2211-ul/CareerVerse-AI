import { ArrowRight, Compass, Clock3, Sparkles, Map, SlidersHorizontal, MessagesSquare } from 'lucide-react'
import { Link } from 'react-router-dom'
import FeatureCard from '../components/FeatureCard'
import { catalogue } from '../utils/recommend'

const featured = [1, 3, 10, 2].map(id => catalogue.find(c => c.id === id))

export default function Home({ matches, goal, ask }) {
  return <>
    <section className="hero">
      <div className="sky" aria-hidden="true" />
      <div className="wrap">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={16} /> Career guidance for students</div>
          <h1>Discover your<br /><span>career path.</span></h1>
          <p>Find tech careers that fit your skills and interests. Build a personal roadmap and practise with a project you can put in your portfolio.</p>
          <div className="actions">
            <Link className="btn primary" to={goal ? '/dashboard' : '/form'}>
              {goal ? 'Continue my plan' : 'Start assessment'} <ArrowRight />
            </Link>
            <Link className="btn" to={matches.length ? '/result' : '/explore'}>
              <Compass /> {matches.length ? 'My report' : 'Explore careers'}
            </Link>
          </div>
          <small><Clock3 size={14} /> {goal ? 'Progress saved in this browser' : 'About 2 minutes'} <i /> No sign-up required</small>
        </div>
      </div>
    </section>
    <section className="wrap featured">
      <div className="row section-head">
        <h2>{matches.length ? 'Your career matches' : 'Featured careers'}</h2>
        <Link className="text-link" to="/explore">View all {catalogue.length} <ArrowRight /></Link>
      </div>
      <div className="card-grid">
        {(matches.length ? matches.slice(0, 4) : featured).map(c => <FeatureCard key={c.id} role={c} score={c.score} />)}
      </div>
    </section>
    <section className="wrap guide">
      <h2>How it works</h2>
      <div className="three">
        <article><SlidersHorizontal /><h3>Share your interests</h3><p>Choose topics you like and the skills you’ve already tried. You can start with no experience.</p><Link to="/form" className="text-link">Build my profile <ArrowRight /></Link></article>
        <article><Map /><h3>Choose a path</h3><p>See how your matches are scored. Compare two roles and pick a project that fits your week.</p><Link to="/compare" className="text-link">Compare careers <ArrowRight /></Link></article>
        <article><MessagesSquare /><h3>Get unstuck</h3><p>Use a built-in guide to pick a project, plan your week or tackle your next skill.</p><button className="text-link" onClick={() => ask()}>Open career guide <ArrowRight /></button></article>
      </div>
    </section>
  </>
}
