function validate(schema) {
  return (req, res, next) => {
    const errors = {}
    const cleaned = {}

    for (const [field, rules] of Object.entries(schema)) {
      const raw = req.body?.[field]
      const str = raw === undefined || raw === null ? '' : String(raw).trim()

      if (rules.required && str === '') {
        errors[field] = `${rules.label || field} is required.`
        continue
      }
      if (!rules.required && str === '') {
        cleaned[field] = undefined
        continue
      }

      if (rules.type === 'string') {
        if (rules.min !== undefined && str.length < rules.min) {
          errors[field] = `${rules.label || field} must be at least ${rules.min} characters.`
        } else if (rules.max !== undefined && str.length > rules.max) {
          errors[field] = `${rules.label || field} must be at most ${rules.max} characters.`
        } else if (rules.pattern && !rules.pattern.test(str)) {
          errors[field] = rules.patternMessage || `${rules.label || field} has an invalid format.`
        }
        cleaned[field] = rules.uppercase ? str.toUpperCase() : str
      } else if (rules.type === 'integer' || rules.type === 'number') {
        const isValidNum = rules.type === 'integer' ? /^-?\d+$/.test(str) : /^-?\d+(\.\d+)?$/.test(str)
        const num = Number(str)
        if (!isValidNum || Number.isNaN(num)) {
          errors[field] = `${rules.label || field} must be a valid ${rules.type}.`
        } else if (rules.min !== undefined && num < rules.min) {
          errors[field] = `${rules.label || field} must be at least ${rules.min}.`
        } else if (rules.max !== undefined && num > rules.max) {
          errors[field] = `${rules.label || field} must be at most ${rules.max}.`
        }
        cleaned[field] = num
      } else if (rules.type === 'enum') {
        if (!rules.values.includes(str)) {
          errors[field] = `${rules.label || field} must be one of: ${rules.values.join(', ')}.`
        }
        cleaned[field] = str
      } else if (rules.type === 'date') {
        const ts = Date.parse(str)
        if (Number.isNaN(ts)) {
          errors[field] = `${rules.label || field} must be a valid date.`
        }
        cleaned[field] = str
      }
    }

    if (Object.keys(errors).length > 0) {
      const err = new Error('Validation failed')
      err.status = 400
      err.name = 'ValidationError'
      err.details = errors
      err.values = req.body
      return next(err)
    }

    req.validated = cleaned
    next()
  }
}

module.exports = validate