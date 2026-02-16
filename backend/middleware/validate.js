const ALLOWED_PRIORITIES = ['low', 'medium', 'high'];

function validateTaskBody(req, res, next) {
  const { title, description, priority, dueDate } = req.body;

  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    return res.status(400).json({ error: 'Title is required and must be a non-empty string' });
  }

  if (title.trim().length > 120) {
    return res.status(400).json({ error: 'Title must be 120 characters or less' });
  }

  if (description !== undefined && typeof description !== 'string') {
    return res.status(400).json({ error: 'Description must be a string' });
  }

  if (priority && !ALLOWED_PRIORITIES.includes(priority)) {
    return res.status(400).json({ error: `Priority must be one of: ${ALLOWED_PRIORITIES.join(', ')}` });
  }

  if (dueDate !== undefined && dueDate !== null && dueDate !== '') {
    const parsed = new Date(dueDate);
    if (isNaN(parsed.getTime())) {
      return res.status(400).json({ error: 'dueDate must be a valid date string' });
    }
  }

  next();
}

module.exports = { validateTaskBody };
