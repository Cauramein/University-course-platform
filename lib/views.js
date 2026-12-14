const fs = require('node:fs/promises')
const path = require('node:path')

const name = 'Shyngys Zaikenov'
const studentId = '252276'
const variant = '10'

function escape(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

function page(title, content) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} | University Course Platform</title>
<link rel="stylesheet" href="/style.css"></head>
<body><header>
<a class="brand" href="/"><svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
<rect width="34" height="34" rx="9" fill="#234ec5"/>
<path fill="white" d="M3 14l14-7 14 7-14 7zM9 19v5q8 6 16 0v-5l-8 4z"/></svg>University Course Platform</a>
<nav><a href="/">Calculator</a><a href="/history">History</a><a href="/about">About</a></nav>
</header><main>${content}</main>
<footer><span>${escape(name)} · ${escape(studentId)}</span><span>Assignment 1 · Variant ${escape(variant)}</span></footer></body></html>`
}

function courseRow(course, i, errors) {
  function field(key, label, min, max) {
    const error = errors[key + i]
    return `<label>${label}
      <input name="${key}" type="number" min="${min}" max="${max}" step="1" required
      value="${escape(course[key])}" aria-invalid="${Boolean(error)}">
      ${error ? '<span class="error">' + error + ' Received “' + escape(course[key]) + '”.</span>' : ''}
    </label>`
  }
  return `<div class="course">
    <b>${i + 1}</b>${field('credits', 'Credits', 1, 1000000000)}
    ${field('percentage', 'Score (%)', 0, 100)}
    <button type="button" class="remove" aria-label="Remove course">×</button>
  </div>`
}

async function form(raw, errors = {}) {
  const html = await fs.readFile(path.join(__dirname, '../public/index.html'), 'utf8')
  const fields = raw.courses.map((course, i) => courseRow(course, i, errors)).join('')
  return page('Calculator', html.replace('{{fields}}', () => fields))
}

function badge(letter) {
  const color = letter.startsWith('F') ? 'low' : letter.startsWith('D') ? 'mid' : ''
  return `<span class="badge ${color}">${escape(letter)}</span>`
}

function resultPage(input, result) {
  const rows = input.courses.map(({ credits, percentage }, i) => {
    const { letter, points } = result.grades[i]
    return `<div class="row"><b>Course ${i + 1}</b><span>${credits} cr · ${percentage}%</span>
      <div>${badge(letter)} &nbsp; ${points.toFixed(2)} pts</div></div>`
  }).join('')
  return page('Result', `<section class="card"><h2>Credit-weighted GPA</h2>
    <strong class="score">${result.gpa.toFixed(2)} / 4.00</strong>
    <p>${result.totalCredits} credits · AITU scale</p>${rows}
    <div class="actions"><a class="button" href="/">Calculate again</a>
    <a href="/history">Last 10 calculations</a></div></section>`)
}

function historyPage(rows) {
  const list = rows.map(({ result, createdAt }) =>
    `<div class="row"><div>${escape(createdAt)} · ${result.totalCredits} credits</div>
      <div>${result.grades.map(g => badge(g.letter)).join(' ')}</div>
      <b>GPA ${result.gpa.toFixed(2)}</b></div>`).join('')
  return page('History', `<section class="card"><h2>Last 10 calculations</h2>
    ${list || '<p>No calculations yet.</p>'}
    <div class="actions"><a href="/">Calculate again</a><a href="/api/history.csv">Download all as CSV</a></div></section>`)
}

function aboutPage() {
  const { scale } = require('./calculator')
  const rows = scale.map(([min, letter, points], i) =>
    `<div class="row">${min}–${i ? scale[i - 1][0] - 1 : 100}% ${badge(letter)} ${points.toFixed(2)} pts</div>`).join('')
  return page('About', `<section class="card"><h2>University Course Platform</h2>
    <p>${escape(name)} · ${escape(studentId)} · Variant ${escape(variant)}</p>
    <h2>AITU grading scale</h2>
    <p>Multiply each course’s points by its credits. Divide the sum by all credits, including FX and F.</p>${rows}</section>`)
}

module.exports = { page, form, resultPage, historyPage, aboutPage }

