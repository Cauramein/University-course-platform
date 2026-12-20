const router = require('express').Router()
const calcCtrl = require('../controllers/calculator.controller')

router.get('/', calcCtrl.getPage)
router.post('/', calcCtrl.postCalculate)

module.exports = router