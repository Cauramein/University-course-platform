function validate(raw) {
  const errors = {}
  const courses = raw.courses.map(({ credits, percentage }, i) => {
    if (!/^\d+$/.test(credits) || Number(credits) < 1 || Number(credits) > 1000000000) {
      errors['credits' + i] = 'Enter positive whole credits up to 1 billion.'
    }
    if (!/^\d+$/.test(percentage) || Number(percentage) > 100) {
      errors['percentage' + i] = 'Enter a whole percentage from 0 to 100.'
    }
    return { credits: Number(credits), percentage: Number(percentage) }
  })
  return { ok: Object.keys(errors).length === 0, values: { courses }, errors }
}

module.exports = validate
