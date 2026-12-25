import { Link } from 'react-router-dom'
import {
  ArrowUpRight, BrainCircuit, CodeXml, ChartNoAxesCombined, PenTool, Cloud, ShieldCheck,
  Blocks, Smartphone, Workflow, Gamepad2, Bot, Boxes, CircuitBoard, Network, Microscope,
  BriefcaseBusiness, PanelsTopLeft, AppWindow, Sparkles, Database, Binary, ChartPie, Layers,
} from 'lucide-react'

const icons = [BrainCircuit, ChartNoAxesCombined, CodeXml, Cloud, ShieldCheck, Blocks, Smartphone,
  Workflow, Gamepad2, PenTool, Bot, BriefcaseBusiness, ChartPie, Layers, Boxes, CircuitBoard,
  Binary, Database, Network, Microscope, BriefcaseBusiness, AppWindow, Sparkles, PanelsTopLeft]
const colors = ['172 131 255', '83 222 197', '99 172 255', '255 157 111', '237 131 193']

export function RoleIcon({ role }) {
  const Icon = icons[role.id - 1]
  return <span className="role-icon" style={{ '--tint': colors[(role.id - 1) % colors.length] }}>
    <Icon size={25} strokeWidth={1.75} />
  </span>
}

function Waves({ seed }) {
  return <svg className="waves" viewBox="0 0 210 84" fill="none" aria-hidden="true">
    {Array.from({ length: 19 }, (_, i) => {
      const phase = Math.sin(seed * 2 + 0.1 * i) * 22
      return <path key={i} stroke="currentColor" strokeWidth=".72"
        d={`M-8 ${18 + i * 3} C65 ${100 - i * 3}, 92 ${-25 + i * 3.5 + phase}, 145 ${33 + i * 2} S205 ${68 - 3 * i}, 232 ${10 + i * 1.7}`} />
    })}
  </svg>
}

export default function FeatureCard({ role, score }) {
  return <Link to={'/career/' + role.id} className="role-card" style={{ '--tint': colors[(role.id - 1) % colors.length] }}>
    <Waves seed={role.id} />
    <div className="row">
      <RoleIcon role={role} />
      <ArrowUpRight size={19} />
    </div>
    <h3>{role.title}</h3>
    {score !== undefined ? <span className="fit">{score}% match</span> : <p>{role.skills.slice(0, role.id === 1 ? 2 : 3).join(' · ')}</p>}
  </Link>
}
