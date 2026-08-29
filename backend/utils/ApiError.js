/**
 * Custom error class used throughout the app so the errorHandler middleware
 * can respond with a consistent shape and the correct HTTP status code.
 */
class ApiError extends Error {
  constructor(statusCode, message, errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = ApiError;
