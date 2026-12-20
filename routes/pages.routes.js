const router = require('express').Router()
const { scale } = require('../lib/calculator')

router.get('/', (req, res) => {
  res.render('home', { title: 'Home' })
})

router.get('/about', (req, res) => {
  res.render('about', { title: 'About', scale })
})

module.exports = router