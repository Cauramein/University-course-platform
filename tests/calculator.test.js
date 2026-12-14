const test = require('node:test')
const assert = require('node:assert/strict')
const calculate = require('../lib/calculator')
const validate = require('../lib/validate')
const { parseQuery } = require('../lib/http-utils')

const ranges = [
  [0, 24, 'F', 0], [25, 49, 'FX', 0], [50, 54, 'D', 1],
  [55, 59, 'D+', 1.33], [60, 64, 'C-', 1.67], [65, 69, 'C', 2],
  [70, 74, 'C+', 2.33], [75, 79, 'B-', 2.67], [80, 84, 'B', 3],
  [85, 89, 'B+', 3.33], [90, 94, 'A-', 3.67], [95, 100, 'A', 4]
]

for (const [min, max, letter, points] of ranges) {
  test(min + ' to ' + max + ' gives ' + letter, () => {
    for (let percentage = min; percentage <= max; percentage++) {
      const result = calculate({ courses: [{ credits: 3, percentage }] })
      assert.deepEqual(result.grades, [{ letter, points }])
      assert.equal(result.gpa, points)
    }
  })
}

test('35.33 weighted points over 10 credits', () => {
  const courses = [{ credits: 5, percentage: 96 }, { credits: 3, percentage: 85 }, { credits: 2, percentage: 78 }]
  assert.equal(calculate({ courses }).gpa, 3.53)
})

test('different credit weights and half-cent rounding', () => {
  const courses = [{ credits: 3, percentage: 90 }, { credits: 1, percentage: 80 }]
  assert.equal(calculate({ courses }).gpa, 3.5)
  assert.equal(calculate({ courses: [{ credits: 1, percentage: 85 }, courses[1]] }).gpa, 3.17)
})

test('F and FX count towards total credits', () => {
  const courses = [{ credits: 3, percentage: 95 }, { credits: 2, percentage: 25 }, { credits: 1, percentage: 24 }]
  const result = calculate({ courses })
  assert.equal(result.totalCredits, 6)
  assert.equal(result.gpa, 2)
})

test('missing, invalid or unmatched fields', () => {
  for (const query of ['', 'credits=0&percentage=', 'credits=3&percentage=101',
    'credits=2&credits=1&percentage=50', 'credits=1&percentage=25.5']) {
    assert.equal(validate(parseQuery(new URLSearchParams(query))).ok, false)
  }
})
