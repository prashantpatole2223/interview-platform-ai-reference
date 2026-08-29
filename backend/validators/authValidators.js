const validator = require('validator');

const validateSignup = (body) => {
  const errors = [];
  const { name, email, password, role } = body;

  if (!name || name.trim().length < 2) {
    errors.push('Name must be at least 2 characters long');
  }
  if (!email || !validator.isEmail(email)) {
    errors.push('A valid email is required');
  }
  if (!password || password.length < 6) {
    errors.push('Password must be at least 6 characters long');
  }
  if (role && !['interviewer', 'candidate'].includes(role)) {
    errors.push('Role must be either "interviewer" or "candidate"');
  }

  return errors;
};

const validateLogin = (body) => {
  const errors = [];
  const { email, password } = body;

  if (!email || !validator.isEmail(email)) {
    errors.push('A valid email is required');
  }
  if (!password) {
    errors.push('Password is required');
  }

  return errors;
};

module.exports = { validateSignup, validateLogin };
