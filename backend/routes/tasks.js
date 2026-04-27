const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { getDb } = require('../database');

const storage = multer.diskStorage({
  destination: path.join(__dirname, '../uploads'),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

const TASK_FIELDS = `
  t.*,
  p.name as project_name,
  b.title as blocked_by_title,
  par.title as parent_task_title
`;

const TASK_JOIN = `
  FROM tasks t
  LEFT JOIN projects p ON p.id = t.project_id
  LEFT JOIN tasks b ON b.id = t.blocked_by_task_id
  LEFT JOIN tasks par ON par.id = t.parent_task_id
`;

router.get('/', (req, res) => {
  const db = getDb();
  const { project_id, status, department, search, assigned_to } = req.query;
  let where = [];
  let params = [];

  if (project_id) { where.push('t.project_id = ?'); params.push(project_id); }
  if (status) { where.push('t.status = ?'); params.push(status); }
  if (department) { where.push('t.department = ?'); params.push(department); }
  if (search) {
    where.push('(t.title LIKE ? OR t.assigned_to LIKE ? OR t.description LIKE ?)');
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }
  if (assigned_to) { where.push('t.assigned_to = ?'); params.push(assigned_to); }

  const whereClause = where.length ? 'WHERE ' + where.join(' AND ') : '';
  const tasks = db.prepare(
    `SELECT ${TASK_FIELDS} ${TASK_JOIN} ${whereClause} ORDER BY t.created_at DESC`
  ).all(...params);
  res.json(tasks);
});

router.get('/:id', (req, res) => {
  const db = getDb();
  const task = db.prepare(
    `SELECT ${TASK_FIELDS} ${TASK_JOIN} WHERE t.id = ?`
  ).get(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  const subtasks = db.prepare(
    'SELECT id, title, status, assigned_to, priority FROM tasks WHERE parent_task_id = ?'
  ).all(req.params.id);
  res.json({ ...task, subtasks });
});

router.post('/', (req, res) => {
  const db = getDb();
  const {
    title, description, project_id, tower, floor, zone,
    assigned_by, assigned_to, approver, department,
    priority, status, estimated_time, actual_time,
    start_date, due_date, blocked_by_task_id, execution_type,
    delay_reason, delay_days, parent_task_id
  } = req.body;

  if (!title) return res.status(400).json({ error: 'Title is required' });

  const result = db.prepare(`
    INSERT INTO tasks
      (title, description, project_id, tower, floor, zone, assigned_by, assigned_to,
       approver, department, priority, status, estimated_time, actual_time,
       start_date, due_date, blocked_by_task_id, execution_type, delay_reason,
       delay_days, parent_task_id)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `).run(
    title, description || null, project_id || null, tower || null, floor || null, zone || null,
    assigned_by || null, assigned_to || null, approver || null, department || null,
    priority || 'Medium', status || 'To Do',
    estimated_time || null, actual_time || null,
    start_date || null, due_date || null,
    blocked_by_task_id || null, execution_type || 'Internal',
    delay_reason || null, delay_days || 0,
    parent_task_id || null
  );

  const task = db.prepare(`SELECT ${TASK_FIELDS} ${TASK_JOIN} WHERE t.id = ?`).get(result.lastInsertRowid);
  res.status(201).json(task);
});

router.put('/:id', (req, res) => {
  const db = getDb();
  const existing = db.prepare('SELECT id FROM tasks WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Task not found' });

  const {
    title, description, project_id, tower, floor, zone,
    assigned_by, assigned_to, approver, department,
    priority, status, estimated_time, actual_time,
    start_date, due_date, blocked_by_task_id, execution_type,
    delay_reason, delay_days
  } = req.body;

  db.prepare(`
    UPDATE tasks SET
      title = ?, description = ?, project_id = ?, tower = ?, floor = ?, zone = ?,
      assigned_by = ?, assigned_to = ?, approver = ?, department = ?,
      priority = ?, status = ?, estimated_time = ?, actual_time = ?,
      start_date = ?, due_date = ?, blocked_by_task_id = ?, execution_type = ?,
      delay_reason = ?, delay_days = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(
    title, description || null, project_id || null, tower || null, floor || null, zone || null,
    assigned_by || null, assigned_to || null, approver || null, department || null,
    priority || 'Medium', status || 'To Do',
    estimated_time || null, actual_time || null,
    start_date || null, due_date || null,
    blocked_by_task_id || null, execution_type || 'Internal',
    delay_reason || null, delay_days || 0,
    req.params.id
  );

  const task = db.prepare(`SELECT ${TASK_FIELDS} ${TASK_JOIN} WHERE t.id = ?`).get(req.params.id);
  res.json(task);
});

router.delete('/:id', (req, res) => {
  const db = getDb();
  const existing = db.prepare('SELECT id FROM tasks WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Task not found' });
  db.prepare('DELETE FROM tasks WHERE id = ?').run(req.params.id);
  res.json({ message: 'Task deleted' });
});

// Photo upload (for Review status)
router.post('/:id/photo', upload.single('photo'), (req, res) => {
  const db = getDb();
  const task = db.prepare('SELECT id FROM tasks WHERE id = ?').get(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  const photoUrl = `/uploads/${req.file.filename}`;
  db.prepare('UPDATE tasks SET photo_url = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
    .run(photoUrl, req.params.id);

  const updated = db.prepare(`SELECT ${TASK_FIELDS} ${TASK_JOIN} WHERE t.id = ?`).get(req.params.id);
  res.json(updated);
});

// Approve task → Completed
router.post('/:id/approve', (req, res) => {
  const db = getDb();
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  if (task.status !== 'Review') return res.status(400).json({ error: 'Task must be in Review status to approve' });

  db.prepare("UPDATE tasks SET status = 'Completed', updated_at = CURRENT_TIMESTAMP WHERE id = ?")
    .run(req.params.id);

  const updated = db.prepare(`SELECT ${TASK_FIELDS} ${TASK_JOIN} WHERE t.id = ?`).get(req.params.id);
  res.json(updated);
});

// Reject task → In Progress
router.post('/:id/reject', (req, res) => {
  const db = getDb();
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  if (task.status !== 'Review') return res.status(400).json({ error: 'Task must be in Review status to reject' });

  db.prepare("UPDATE tasks SET status = 'In Progress', updated_at = CURRENT_TIMESTAMP WHERE id = ?")
    .run(req.params.id);

  const updated = db.prepare(`SELECT ${TASK_FIELDS} ${TASK_JOIN} WHERE t.id = ?`).get(req.params.id);
  res.json(updated);
});

module.exports = router;
