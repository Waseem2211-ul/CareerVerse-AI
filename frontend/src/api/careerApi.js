const base = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')

export async function askMentor(message, context, chat, signal) {
  const history = chat.filter(turn => !turn.local).slice(-6).map(({ role, content }) =>
    ({ role, content: content.slice(0, role === 'assistant' ? 4000 : 1500) }))
  const response = await fetch(base + '/api/chat', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, signal,
    body: JSON.stringify({ message, context, history }),
  })
  if (response.status === 503) throw new Error('Live mentoring is not configured. Try a quick guide below.')
  if (response.status === 429) throw new Error('The mentor is busy. Please try again in a minute.')
  if (!response.ok) throw new Error('The mentor is unavailable. Try again or use a quick guide.')
  const data = await response.json()
  if (typeof data.reply !== 'string' || !data.reply.trim()) throw new Error('No answer received. Please retry.')
  return data.reply
}

export async function mentorAvailable(signal) {
  const response = await fetch(base + '/api/health', { signal, cache: 'no-store' })
  return response.ok && (await response.json()).mentorConfigured === true
}
