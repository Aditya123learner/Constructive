const express = require('express');
const router = express.Router();
const { getDb } = require('../database');

router.get('/task/:taskId', (req, res) => {
  const db = getDb();
  const comments = db.prepare(
    'SELECT * FROM comments WHERE task_id = ? ORDER BY created_at ASC'
  ).all(req.params.taskId);
  res.json(comments);
});

router.post('/task/:taskId', (req, res) => {
  const { author, body } = req.body;
  if (!author || !body) return res.status(400).json({ error: 'Author and body are required' });
  const db = getDb();
  const task = db.prepare('SELECT id FROM tasks WHERE id = ?').get(req.params.taskId);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  const result = db.prepare(
    'INSERT INTO comments (task_id, author, body) VALUES (?, ?, ?)'
  ).run(req.params.taskId, author, body);
  const comment = db.prepare('SELECT * FROM comments WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(comment);
});

router.delete('/:id', (req, res) => {
  const db = getDb();
  const comment = db.prepare('SELECT id FROM comments WHERE id = ?').get(req.params.id);
  if (!comment) return res.status(404).json({ error: 'Comment not found' });
  db.prepare('DELETE FROM comments WHERE id = ?').run(req.params.id);
  res.json({ message: 'Comment deleted' });
});

module.exports = router;
