const router = require('express').Router()
const ctrl = require('../controllers/courses.controller')
const validate = require('../middlewares/validate')
const loadItem = require('../middlewares/load-item')
const { courseSchema } = require('../services/courses.service')

function renderFormOnValidationError(mode) {
  return (err, req, res, next) => {
    if (err.status !== 400 || !err.details) return next(err)
    const course = mode === 'edit' ? { ...req.body, id: req.item.id } : req.body
    const action = mode === 'edit' ? `/courses/${req.item.id}` : '/courses'
    res.status(400).render('courses/form', {
      title: mode === 'edit' ? `Edit ${req.item.code}` : 'New Course',
      mode,
      course,
      errors: err.details,
      action
    })
  }
}

router.get('/', ctrl.listPage)
router.get('/new', ctrl.newForm)
router.post('/', validate(courseSchema), ctrl.create, renderFormOnValidationError('create'))

router.get('/:id', loadItem, ctrl.showPage)
router.get('/:id/edit', loadItem, ctrl.editForm)
router.post('/:id', loadItem, validate(courseSchema), ctrl.update, renderFormOnValidationError('edit'))
router.post('/:id/delete', loadItem, ctrl.remove)

module.exports = router