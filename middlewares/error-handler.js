function errorHandler(err, req, res, _next) {
  const status = err.status || 500
  const isApi = req.originalUrl.startsWith('/api/')

  if (status >= 500) {
    console.error(err.stack || err)
  }

  const message = status >= 500 ? 'Internal server error' : err.message

  if (isApi) {
    const payload = { error: err.name || (status >= 500 ? 'ServerError' : 'Error'), message }
    if (err.details) payload.details = err.details
    return res.status(status).json(payload)
  }

  res.status(status).render('error', {
    title: `Error ${status}`,
    status,
    message,
    details: err.details || null
  })
}

module.exports = errorHandler