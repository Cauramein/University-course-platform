const { randomUUID } = require('node:crypto')
const repo = require('../models/courses.repository')

const ALLOWED_SORTS = ['code', 'title', 'credits', 'trimester', 'capacity']
const ALLOWED_LANGUAGES = ['en', 'ru', 'kz']

const courseSchema = {
  code: {
    type: 'string',
    label: 'Course code',
    required: true,
    min: 4,
    max: 12,
    uppercase: true,
    pattern: /^[A-Z]{2,4}\d{3,4}$/i,
    patternMessage: 'Course code must match pattern like WT1208 (2–4 letters + 3–4 digits).'
  },
  title: { type: 'string', label: 'Title', required: true, min: 3, max: 120 },
  credits: { type: 'integer', label: 'Credits', required: true, min: 1, max: 10 },
  trimester: { type: 'integer', label: 'Trimester', required: true, min: 1, max: 12 },
  language: { type: 'enum', label: 'Language', required: true, values: ALLOWED_LANGUAGES },
  capacity: { type: 'integer', label: 'Capacity', required: true, min: 1, max: 500 }
}

function makeError(status, name, message, details) {
  const err = new Error(message)
  err.status = status
  err.name = name
  if (details) err.details = details
  return err
}

async function list({ q = '', language = '', sort = 'code', order = 'asc' } = {}) {
  const cleanSort = sort || 'code'
  const cleanOrder = (order || 'asc').toLowerCase()

  if (!ALLOWED_SORTS.includes(cleanSort)) {
    throw makeError(400, 'ValidationError', `Invalid sort field. Allowed: ${ALLOWED_SORTS.join(', ')}.`)
  }
  if (!['asc', 'desc'].includes(cleanOrder)) {
    throw makeError(400, 'ValidationError', 'Invalid order. Allowed: asc, desc.')
  }
  if (language && !ALLOWED_LANGUAGES.includes(language)) {
    throw makeError(400, 'ValidationError', `Invalid language. Allowed: ${ALLOWED_LANGUAGES.join(', ')}.`)
  }

  let items = await repo.findAll()

  const term = String(q).trim().toLowerCase()
  if (term) {
    items = items.filter(c =>
      c.code.toLowerCase().includes(term) || c.title.toLowerCase().includes(term)
    )
  }

  if (language) {
    items = items.filter(c => c.language === language)
  }

  const dir = cleanOrder === 'desc' ? -1 : 1
  items.sort((a, b) => {
    const va = a[cleanSort]
    const vb = b[cleanSort]
    if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir
    return String(va).localeCompare(String(vb)) * dir
  })

  return items
}

async function getById(id) {
  return repo.findById(id)
}

async function create(data) {
  const all = await repo.findAll()
  const duplicate = all.find(c => c.code.toUpperCase() === data.code.toUpperCase())
  if (duplicate) {
    throw makeError(409, 'Conflict', `Course code "${data.code}" already exists.`, {
      code: `Course code "${data.code}" is already in use.`
    })
  }

  const now = new Date().toISOString()
  return repo.create({
    id: randomUUID(),
    ...data,
    createdAt: now,
    updatedAt: now
  })
}

async function update(id, data) {
  const all = await repo.findAll()
  const duplicate = all.find(c => c.code.toUpperCase() === data.code.toUpperCase() && c.id !== id)
  if (duplicate) {
    throw makeError(409, 'Conflict', `Course code "${data.code}" already exists.`, {
      code: `Course code "${data.code}" is already in use.`
    })
  }

  return repo.update(id, {
    ...data,
    updatedAt: new Date().toISOString()
  })
}

async function remove(id) {
  return repo.remove(id)
}

module.exports = {
  ALLOWED_SORTS,
  ALLOWED_LANGUAGES,
  courseSchema,
  list,
  getById,
  create,
  update,
  remove
}