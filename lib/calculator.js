const scale = [
  [98, 'A+', 4.33], [95, 'A', 4], [90, 'A-', 3.67], [85, 'B+', 3.33],
  [80, 'B', 3], [75, 'B-', 2.67], [70, 'C+', 2.33],
  [65, 'C', 2], [60, 'C-', 1.67], [55, 'D+', 1.33],
  [50, 'D', 1], [25, 'FX', 0], [0, 'F', 0]
]

function calculate({ courses }) {
  let totalCredits = 0
  let weighted = 0
  const grades = courses.map(({ credits, percentage }) => {
    const [, letter, points] = scale.find(([min]) => percentage >= min)
    totalCredits += credits
    weighted += credits * Math.round(points * 100)
    return { letter, points }
  })
  const gpa = Math.round(weighted / totalCredits) / 100
  const counted = courses.length > 1
  ? [...courses].sort((a, b) => a.percentage - b.percentage).slice(1)
  : courses
  return { grades, totalCredits, gpa }
}

module.exports = calculate
module.exports.scale = scale
