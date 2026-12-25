import { practice } from '../data/practice.js'

// Progress keys identify the work, so changing skills or study pace cannot
// silently mark a different task complete.
export function generateRoadmap(role, profile) {
  const known = role.skills.filter(s => profile?.skills.includes(s))
  const gaps = role.skills.filter(s => !known.includes(s))
  const tasks = [
    ...gaps.map(skill => ({
      id: 'skill-' + skill, title: 'Practise ' + skill,
      detail: practice[skill],
      effort: profile?.level === '3+ years' ? 3 : profile?.level === '1–2 years' ? 4 : 6,
    })),
    { id: 'build', title: 'Build a first version', detail: role.project, effort: 10 },
    { id: 'check', title: 'Check your work', detail: role.check, effort: 4 },
    { id: 'share', title: 'Write your case study', detail: 'Show the problem, your solution and the results. Include a demo or screenshots, one limitation and your next improvement.', effort: 3 },
  ]
  let total = 0
  const pace = profile?.hours || 5
  return tasks.map(task => {
    total += task.effort
    return { ...task, week: Math.ceil(total / pace) }
  })
}
