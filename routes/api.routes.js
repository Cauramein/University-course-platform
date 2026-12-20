const router = require('express').Router()
const coursesCtrl = require('../controllers/courses.controller')
const calcCtrl = require('../controllers/calculator.controller')
const loadItem = require('../middlewares/load-item')

router.get('/courses', coursesCtrl.listJson)
router.get('/courses/:id', loadItem, coursesCtrl.showJson)
router.get('/calculate', calcCtrl.apiCalculate)

module.exports = router