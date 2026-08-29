const express = require('express');
const { signup, login, refresh, logout, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { validateSignup, validateLogin } = require('../validators/authValidators');

const router = express.Router();

router.post('/signup',(req, res, next)=>{console.log('reached to signup router'); next()}, validate(validateSignup), signup);
router.post('/login', validate(validateLogin), login);
router.post('/refresh', refresh);
router.post('/logout', logout);
router.get('/me', protect, getMe);

module.exports = router;
