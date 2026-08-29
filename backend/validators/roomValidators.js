const validateCreateRoom = (body) => {
  const errors = [];
  const { title } = body;

  if (!title || title.trim().length < 3) {
    errors.push('Room title must be at least 3 characters long');
  }
  if (title && title.length > 100) {
    errors.push('Room title cannot exceed 100 characters');
  }

  return errors;
};

const validateJoinRoom = (body) => {
  const errors = [];
  const { code } = body;

  if (!code || code.trim().length < 4) {
    errors.push('A valid room code is required');
  }

  return errors;
};

module.exports = { validateCreateRoom, validateJoinRoom };
