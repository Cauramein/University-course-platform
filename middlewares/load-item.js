const coursesService = require('../services/courses.service')

async function loadItem(req, res, next) {
  const course = await coursesService.getById(req.params.id)
  if (!course) {
    const err = new Error(`Course not found: ${req.params.id}`)
    err.status = 404
    err.name = 'NotFound'
    return next(err)
  }
  req.item = course
  res.locals.course = course
  next()
}

module.exports = loadItem