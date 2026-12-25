import { useEffect, useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Sparkles, Send, X } from 'lucide-react'
import { askMentor } from '../api/careerApi'
import { generateRoadmap } from '../utils/roadmap'

function guideFor(role, profile, task, first) {
  if (!role) return {
    'Find a path': 'Pick a task you enjoy, such as designing a screen or interpreting a chart. Search **Explore careers** for a matching skill, then compare two roles.',
    'Plan my week': 'Spend one session comparing two careers. Pick a sample project, try a small part of it on another day, then write down which parts you enjoyed.',
  }
  if (!task) return {
    'Review my project': role.check,
    'Prepare for interviews': 'Pick one challenge from your project. Explain the problem, the change you made and how you verified it.',
  }
  const hours = profile?.hours || 5
  return {
    [first ? 'First step' : 'Next step']: '**' + task.title + '**\n\n' + task.detail,
    'Project idea': role.project + '\n\n' + role.check,
    'Plan my week': 'Set aside **' + hours + ' hours**. Spend one hour reviewing an example, ' +
      (hours - 2) + (hours === 3 ? ' hour on **' : ' hours on **') + task.title.toLowerCase() + '** and the last hour testing and writing up what you learned.',
  }
}

export default function AIChat({ role, profile, completed = [], onClose }) {
  const dialog = useRef(null)
  const log = useRef(null)
  const request = useRef(null)
  const [chat, setChat] = useState([])
  const [draft, setDraft] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const tasks = role ? generateRoadmap(role, profile) : []
  const task = tasks.find(t => !completed.includes(t.id))
  const guides = guideFor(role, profile, task, task === tasks[0])
  const known = role?.skills.filter(s => profile?.skills.includes(s)) ?? []
  const gaps = role?.skills.filter(s => !known.includes(s)) ?? []

  useEffect(() => {
    const node = dialog.current
    node.showModal()
    return () => {
      request.current?.abort()
      node.close()
    }
  }, [])
  useEffect(() => { log.current.scrollTop = log.current.scrollHeight }, [chat, loading, error])

  async function send(e) {
    e.preventDefault()
    const message = draft.trim()
    if (!message || loading) return
    setLoading(true)
    setError('')
    const controller = new AbortController()
    request.current = controller
    const timer = setTimeout(() => controller.abort(), 35000)
    const context = {
      career: role?.title, project: role?.project, nextTask: task?.title,
      skills: known.join(', ') || undefined, gaps: gaps.join(', ') || undefined,
      pace: profile ? profile.hours + ' hours a week' : undefined, level: profile?.level,
    }
    const question = { role: 'user', content: message }
    setChat([...chat, question])
    setDraft('')
    try {
      const reply = await askMentor(message, context, chat, controller.signal)
      setChat([...chat, question, { role: 'assistant', content: reply }])
    } catch (err) {
      setChat(chat)
      setDraft(message)
      setError(err.name === 'Error' ? err.message : 'Couldn’t connect. Retry or choose a quick guide.')
    } finally {
      clearTimeout(timer)
      setLoading(false)
    }
  }

  return <dialog ref={dialog} aria-labelledby="mentor-title" onCancel={onClose} className="mentor">
    <div className="row">
      <div className="inline"><Sparkles /><h2 id="mentor-title">AI Mentor</h2></div>
      <button className="icon" aria-label="Close mentor" onClick={onClose}><X /></button>
    </div>
    <p>{role?.title || 'Career exploration'}</p>
    <div className="chat-log" ref={log} role="log">
      {!chat.length && <p>What would you like to work on? Ask about a skill, a portfolio project or an interview.</p>}
      {chat.map((item,i) => <div key={i} className={'bubble ' + item.role}>
        <small>{item.local ? 'Quick guide · offline' : item.role === 'user' ? 'You' : 'AI Mentor'}</small>
        {item.role === 'user' ? <p>{item.content}</p> :
          <ReactMarkdown skipHtml disallowedElements={['img']} remarkPlugins={[remarkGfm]}
            components={{ a: props => <a href={props.href} target="_blank" rel="noreferrer">{props.children}</a> }}>
            {item.content}
          </ReactMarkdown>}
      </div>)}
      {loading && <small>Waiting for the mentor…</small>}
      {error && <p role="alert">{error}</p>}
    </div>
    <small>Quick guides · work without AI</small>
    <div className="tags pick">
      {Object.entries(guides).map(([title, content]) => <button key={title} disabled={loading} onClick={() => {
        setError('')
        setChat([...chat, { role: 'assistant', local: true, content }])
      }}>{title}</button>)}
    </div>
    <form onSubmit={send} className="inline">
      <input type="text" placeholder="Ask the AI mentor…" aria-label="Your question" value={draft}
        maxLength={1500} onChange={e => setDraft(e.target.value)} readOnly={loading} />
      <button className="btn primary" aria-label="Send question" disabled={!draft.trim() || loading}><Send /></button>
    </form>
    <small>Sending shares recent messages and study context with OpenRouter. Leave out personal details. Closing clears this chat.</small>
  </dialog>
}
