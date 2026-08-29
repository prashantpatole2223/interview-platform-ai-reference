const ApiError = require('../utils/ApiError');

/**
 * Generic validation middleware factory.
 * Takes a validator function (req.body) => string[] of error messages.
 * If any errors are returned, responds with 400 and the list of messages.
 */
const validate = (validatorFn) => (req, res, next) => {
  const errors = validatorFn(req.body || {});
  if (errors.length > 0) {
    throw new ApiError(400, 'Validation failed', errors);
  }
  next();
};

module.exports = validate;
