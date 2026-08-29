/**
 * Generates a short, human-friendly, unique-enough room code
 * e.g. "7F3-K9Q2". Uniqueness against the database is verified
 * by the caller (roomService) before saving.
 */
const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O/1/I to avoid confusion

const generateRoomCode = () => {
  let part1 = '';
  let part2 = '';
  for (let i = 0; i < 3; i++) {
    part1 += CHARS[Math.floor(Math.random() * CHARS.length)];
  }
  for (let i = 0; i < 4; i++) {
    part2 += CHARS[Math.floor(Math.random() * CHARS.length)];
  }
  return `${part1}-${part2}`;
};

module.exports = generateRoomCode;
