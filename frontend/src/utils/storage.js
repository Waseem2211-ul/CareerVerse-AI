import { catalogue, hours, interests, levels, skills, styles } from './recommend.js'

export const key = 'careerverse.workspace.v2'
export const empty = { profile: null, goal: null, progress: {} }
const subset = (values, allowed) =>
  Array.isArray(values) && values.every(value => allowed.includes(value))

export function restore(raw) {
  try {
    const data = JSON.parse(raw)
    if (!data) return empty
    const p = data.profile
    const profile = p && typeof p.name === 'string' && p.name.length <= 50 &&
      subset(p.interests, interests) && p.interests.length && subset(p.skills, skills) &&
      hours.includes(p.hours) && levels.includes(p.level) && styles.includes(p.style) ? p : null
    const goal = catalogue.some(c => c.id === data.goal) ? data.goal : null
    const progress = {}
    for (const { id } of catalogue) {
      const tasks = data.progress?.[id]
      if (Array.isArray(tasks)) progress[id] = tasks.filter(v => typeof v === 'string')
    }
    return { profile, goal, progress }
  } catch {
    return empty
  }
}

export function loadWorkspace() {
  try { return restore(localStorage.getItem(key)) } catch { return empty }
}
