import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, Sparkles, X } from 'lucide-react'

export default function Navbar({ onAsk }) {
  const [open, setOpen] = useState(false)
  return <header className="mast" onKeyDown={e => e.key === 'Escape' && setOpen(false)}>
    <div className="wrap header">
      <Link to="/" className="brand" onClick={() => setOpen(false)}>
        <img width="37" height="37" src="/favicon.svg" alt="" />
        <span>CareerVerse <b>AI</b></span>
      </Link>
      <nav aria-label="Main" id="nav" className={open ? 'open' : ''} onClick={() => setOpen(false)}>
        <NavLink to="/">Home</NavLink>
        <NavLink to="/explore">Explore careers</NavLink>
        <NavLink to="/dashboard">My dashboard</NavLink>
      </nav>
      <button className="mentor-button" onClick={() => { setOpen(false); onAsk() }}>
        <Sparkles size={17} /> Career guide
      </button>
      <button className="menu icon" aria-controls="nav" aria-expanded={open} aria-label="Navigation menu" onClick={() => setOpen(!open)}>
        {open ? <X /> : <Menu />}
      </button>
    </div>
  </header>
}
