const express = require('express');
const {
  createRoom,
  joinRoom,
  getMyRooms,
  getRoomByCode,
  endRoom,
  getRoomMessages,
} = require('../controllers/roomController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { validateCreateRoom, validateJoinRoom } = require('../validators/roomValidators');

const router = express.Router();

router.use(protect); // every room route requires authentication

router.post('/', validate(validateCreateRoom), createRoom);
router.post('/join', validate(validateJoinRoom), joinRoom);
router.get('/mine', getMyRooms);
router.get('/:code', getRoomByCode);
router.patch('/:code/end', endRoom);
router.get('/:code/messages', getRoomMessages);

module.exports = router;
