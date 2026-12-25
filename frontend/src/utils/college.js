// Starting points for research only. No programme or eligibility mapping is implied.
export function generateCollegeInfo(role) {
  const design = role.interest === 'Design'
  const data = role.interest === 'Data'
  return {
    colleges: design ? ['NID Ahmedabad', 'IIT Bombay'] : data
      ? ['IIT Bombay', 'IIT Delhi', 'BITS Pilani', 'VIT Vellore']
      : ['IIT Madras', 'Anna University', 'NIT Trichy', 'VIT Vellore'],
    exams: design ? ['UCEED', 'NID DAT'] : ['JEE Main', 'JEE Advanced', 'GATE'],
    preparation: role.skills.slice(0, 3),
  }
}
