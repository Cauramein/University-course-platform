const coursesService = require('../services/courses.service')

function readFilters(query) {
  return {
    q: typeof query.q === 'string' ? query.q : '',
    language: typeof query.language === 'string' ? query.language : '',
    sort: typeof query.sort === 'string' && query.sort ? query.sort : 'code',
    order: typeof query.order === 'string' && query.order ? query.order : 'asc'
  }
}

async function listPage(req, res) {
  const filters = readFilters(req.query)
  const courses = await coursesService.list(filters)
  const msg = req.query.msg || ''
  res.render('courses/list', {
    title: 'Courses',
    courses,
    filters,
    msg,
    allowedSorts: coursesService.ALLOWED_SORTS,
    allowedLanguages: coursesService.ALLOWED_LANGUAGES
  })
}

async function listJson(req, res) {
  const filters = readFilters(req.query)
  const courses = await coursesService.list(filters)
  res.json(courses)
}

function newForm(req, res) {
  res.render('courses/form', {
    title: 'New Course',
    mode: 'create',
    course: { code: '', title: '', credits: 5, trimester: 5, language: 'en', capacity: 30 },
    errors: {},
    action: '/courses'
  })
}

async function create(req, res) {
  try {
    const created = await coursesService.create(req.validated)
    res.redirect(303, `/courses/${created.id}?msg=created`)
  } catch (err) {
    if (err.status === 409) {
      return res.status(409).render('courses/form', {
        title: 'New Course',
        mode: 'create',
        course: req.body,
        errors: err.details || { code: err.message },
        action: '/courses'
      })
    }
    throw err
  }
}

function showPage(req, res) {
  res.render('courses/show', {
    title: req.item.code,
    course: req.item,
    msg: req.query.msg || ''
  })
}

function showJson(req, res) {
  res.json(req.item)
}

function editForm(req, res) {
  res.render('courses/form', {
    title: `Edit ${req.item.code}`,
    mode: 'edit',
    course: req.item,
    errors: {},
    action: `/courses/${req.item.id}`
  })
}

async function update(req, res) {
  try {
    const updated = await coursesService.update(req.item.id, req.validated)
    res.redirect(303, `/courses/${updated.id}?msg=updated`)
  } catch (err) {
    if (err.status === 409) {
      return res.status(409).render('courses/form', {
        title: `Edit ${req.item.code}`,
        mode: 'edit',
        course: { ...req.body, id: req.item.id },
        errors: err.details || { code: err.message },
        action: `/courses/${req.item.id}`
      })
    }
    throw err
  }
}

async function remove(req, res) {
  await coursesService.remove(req.item.id)
  res.redirect(303, '/courses?msg=deleted')
}

module.exports = {
  listPage,
  listJson,
  newForm,
  create,
  showPage,
  showJson,
  editForm,
  update,
  remove
}