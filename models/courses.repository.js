const fs = require('node:fs/promises')
const path = require('node:path')

const folder = path.join(__dirname, '..', 'data')
const file = path.join(folder, 'courses.json')
let queue = Promise.resolve()

function enqueue(task) {
  const result = queue.then(task)
  queue = result.catch(() => {})
  return result
}

async function readAll() {
  try {
    const raw = await fs.readFile(file, 'utf8')
    const data = JSON.parse(raw)
    if (!Array.isArray(data)) throw new Error('Invalid courses.json format')
    return data
  } catch (err) {
    if (err.code !== 'ENOENT') throw err
    await fs.mkdir(folder, { recursive: true })
    await fs.writeFile(file, '[]')
    return []
  }
}

async function writeAll(rows) {
  await fs.mkdir(folder, { recursive: true })
  await fs.writeFile(file, JSON.stringify(rows, null, 2))
}

function findAll() {
  return enqueue(readAll)
}

function findById(id) {
  return enqueue(async () => {
    const rows = await readAll()
    return rows.find(item => item.id === id) || null
  })
}

function create(record) {
  return enqueue(async () => {
    const rows = await readAll()
    rows.push(record)
    await writeAll(rows)
    return record
  })
}

function update(id, changes) {
  return enqueue(async () => {
    const rows = await readAll()
    const index = rows.findIndex(item => item.id === id)
    if (index === -1) return null
    rows[index] = { ...rows[index], ...changes }
    await writeAll(rows)
    return rows[index]
  })
}

function remove(id) {
  return enqueue(async () => {
    const rows = await readAll()
    const next = rows.filter(item => item.id !== id)
    if (next.length === rows.length) return false
    await writeAll(next)
    return true
  })
}

module.exports = { findAll, findById, create, update, remove }