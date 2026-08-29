const Room = require('../models/Room');
const generateRoomCode = require('../utils/generateRoomCode');

/**
 * Generates a room code and retries on the rare chance of a collision
 * with an existing room code in the database.
 */
const generateUniqueRoomCode = async () => {
  let code;
  let exists = true;
  let attempts = 0;

  while (exists && attempts < 10) {
    code = generateRoomCode();
    // eslint-disable-next-line no-await-in-loop
    exists = await Room.exists({ code });
    attempts += 1;
  }

  if (exists) {
    throw new Error('Could not generate a unique room code, please try again');
  }

  return code;
};

module.exports = { generateUniqueRoomCode };
