import { jsPDF } from 'jspdf'
import { generateRoadmap } from './roadmap.js'
import { generateCollegeInfo } from './college.js'

export function generateCareerPDF(profile, matches, role, completed) {
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true })
  const ink = '#191832', muted = '#4a4964', violet = '#5c37bd'
  const tasks = generateRoadmap(role, profile)
  let y
  function page(title) {
    pdf.setFillColor(23, 20, 51).rect(0, 0, 210, 38, 'F')
    pdf.setFont('helvetica', 'bold').setTextColor('#c2abff').setFontSize(10)
    pdf.text('CAREERVERSE AI', 18, 14)
    pdf.setTextColor('#ffffff').setFontSize(21).text(title, 18, 29)
    pdf.setFontSize(9).setTextColor(muted)
    pdf.text('CareerVerse AI    /    Personal career guide', 18, 285)
    pdf.text(String(pdf.getNumberOfPages()), 192, 285, { align: 'right' })
    y = 50
  }
  function line(text, size = 11, color = muted, bold = false) {
    pdf.setFont('helvetica', bold ? 'bold' : 'normal').setFontSize(size)
    const lines = pdf.splitTextToSize(text, 173)
    const height = lines.length * size * 0.44 + 3
    if (y + height > 278) { pdf.addPage(); page(role.title) }
    pdf.setFont('helvetica', bold ? 'bold' : 'normal').setFontSize(size).setTextColor(color)
    pdf.text(lines, 18, y)
    y += height
  }
  function heading(title) {
    y += 3
    line(title, 14, violet, true)
  }
  page('Your career report')
  // System fonts preserve names in scripts outside the built-in PDF fonts.
  if (profile.name) {
    const canvas = document.createElement('canvas')
    canvas.width = 1600
    canvas.height = 80
    const ctx = canvas.getContext('2d')
    ctx.font = 'bold 40px sans-serif'
    ctx.fillStyle = ink
    ctx.fillText(profile.name, 0, 54, 1590)
    pdf.addImage(canvas, 'PNG', 18, y - 6, 174, 8.7)
    y += 10
  }
  line([profile.level, profile.style, profile.hours + ' hours per week'].join('   /   '))
  line('Interests: ' + profile.interests.join(', '))
  heading('Your matches')
  matches.forEach((c, i) => line((i + 1) + '.   ' + c.title + '   /   ' + c.score + '%', 11, c.id === role.id ? violet : ink, true))
  heading(role.title + '   /   ' + role.score + '% match')
  line(role.description)
  line('Interest ' + role.points.interest + '/50    |    Skills ' + role.points.skills + '/40    |    Work style ' + role.points.style + '/10')
  line('Selected skills: ' + (role.known.join(', ') || 'None yet'))
  line('To practise: ' + (role.gaps.join(', ') || 'Apply your skills to the project'))
  if (role.salary) line('Illustrative only: ' + role.salary.replaceAll('₹', 'INR ') + '   /   ' + role.demand + ' demand')
  line('Scores measure profile overlap. They do not predict employment or pay.', 10)
  pdf.addPage()
  page(role.title + ' plan')
  line('Estimated duration: ' + tasks.at(-1).week + ' weeks at ' + profile.hours + ' hours per week')
  tasks.forEach(t => {
    line((completed.includes(t.id) ? '[x]  ' : '[  ]  ') + 'By week ' + t.week + '   /   ' + t.title + '   /   ' + t.effort + 'h', 11, ink, true)
    if (!t.id.startsWith('skill-')) line(t.detail)
  })
  heading('Courses and topics')
  line(role.courses.join('   /   '))
  heading('Study options in India')
  const info = generateCollegeInfo(role)
  line('Institutions to research: ' + info.colleges.join(', '))
  line('Exams to explore: ' + info.exams.join(', '))
  line('Confirm eligibility and admission routes with each programme.', 10)
  pdf.save('CareerVerse-' + role.title.replace(/[^A-Za-z0-9]+/g, '-') + '.pdf')
}
