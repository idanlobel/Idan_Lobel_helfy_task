const express = require('express');
const router = express.Router();
const { validateTaskBody } = require('../middleware/validate');

let tasks = [];
let nextId = 1;

router.get('/', (req, res) => {
  res.json(tasks);
});

router.post('/', validateTaskBody, (req, res) => {
  const { title, description, priority, dueDate } = req.body;

  const task = {
    id: nextId++,
    title: title.trim(),
    description: (description || '').trim(),
    completed: false,
    createdAt: new Date(),
    priority: priority || 'medium',
    dueDate: dueDate ? new Date(dueDate) : null,
  };

  tasks.push(task);
  res.status(201).json(task);
});

router.put('/:id', validateTaskBody, (req, res) => {
  const id = parseInt(req.params.id, 10);
  const index = tasks.findIndex((t) => t.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const { title, description, priority, dueDate } = req.body;

  tasks[index] = {
    ...tasks[index],
    title: title.trim(),
    description: (description || '').trim(),
    priority: priority || tasks[index].priority,
    dueDate: dueDate !== undefined ? (dueDate ? new Date(dueDate) : null) : tasks[index].dueDate,
  };

  res.json(tasks[index]);
});

router.delete('/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const index = tasks.findIndex((t) => t.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const removed = tasks.splice(index, 1);
  res.json(removed[0]);
});

router.patch('/:id/toggle', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const index = tasks.findIndex((t) => t.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }

  tasks[index].completed = !tasks[index].completed;
  res.json(tasks[index]);
});

module.exports = router;
