import careers from '../data/courses.js'
import { paths } from '../data/paths.js'

export const catalogue = careers.map(career => {
  const [interest, style, project, check] = paths[career.id]
  return { ...career, interest, style, project, check }
})
export const interests = [...new Set(catalogue.map(c => c.interest))]
export const skills = [...new Set(catalogue.flatMap(c => c.skills))].sort()
export const styles = [...new Set(catalogue.map(c => c.style))]
export const levels = ['Beginner', '1–2 years', '3+ years']
export const hours = [3, 5, 8, 12]

export function scoreCareer(career, profile) {
  const known = career.skills.filter(s => profile.skills.includes(s))
  const gaps = career.skills.filter(s => !profile.skills.includes(s))
  const points = {
    interest: profile.interests.includes(career.interest) ? 50 : 0,
    skills: Math.round(40 * known.length / career.skills.length),
    style: profile.style === career.style ? 10 : 0,
  }
  return {
    ...career, known, gaps, points,
    score: points.interest + points.skills + points.style,
  }
}

export function rankCareers(profile) {
  if (!profile?.interests.length) return []
  return catalogue.map(c => scoreCareer(c, profile))
    .filter(c => c.points.interest || c.points.skills)
    .sort((a,b) => b.score - a.score || b.known.length - a.known.length || a.id - b.id)
    .slice(0, 5)
}
