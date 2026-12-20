const { randomUUID } = require('node:crypto')
const calculate = require('../lib/calculator')
const validateCalc = require('../lib/validate')
const storage = require('../lib/storage')
const { parseQuery } = require('../lib/http-utils')

function parseRawFromBody(body) {
  const credits = Array.isArray(body.credits) ? body.credits : (body.credits !== undefined ? [body.credits] : [])
  const percentage = Array.isArray(body.percentage) ? body.percentage : (body.percentage !== undefined ? [body.percentage] : [])
  const count = Math.max(1, credits.length, percentage.length)
  const courses = []
  for (let i = 0; i < count; i++) {
    courses.push({ credits: credits[i] ?? '', percentage: percentage[i] ?? '' })
  }
  return { courses }
}

function getPage(req, res) {
  const defaultRows = {
    courses: [
      { credits: 5, percentage: 96 },
      { credits: 3, percentage: 85 },
      { credits: 2, percentage: 78 }
    ]
  }
  res.render('calculator', {
    title: 'GPA Calculator',
    raw: defaultRows,
    errors: {},
    result: null
  })
}

async function postCalculate(req, res) {
  const raw = parseRawFromBody(req.body)
  const { ok, values, errors } = validateCalc(raw)
  if (!ok) {
    return res.status(400).render('calculator', {
      title: 'GPA Calculator',
      raw,
      errors,
      result: null
    })
  }
  const result = calculate(values)
  await storage.addRecord({
    id: randomUUID(),
    input: values,
    result,
    createdAt: new Date().toISOString()
  })
  res.render('calculator', {
    title: 'GPA Result',
    raw: values,
    errors: {},
    result
  })
}

async function apiCalculate(req, res) {
  const query = new URL(req.originalUrl, 'http://localhost').searchParams
  const raw = parseQuery(query)
  const { ok, values, errors } = validateCalc(raw)
  if (!ok) {
    return res.status(400).json({ error: 'ValidationError', details: errors })
  }
  const result = calculate(values)
  const calculatedAt = new Date().toISOString()
  await storage.addRecord({ id: randomUUID(), input: values, result, createdAt: calculatedAt })
  res.json({ input: values, result, calculatedAt })
}

module.exports = { getPage, postCalculate, apiCalculate }