const express = require('express');
const router = express.Router();
const { getDb } = require('../database');

router.get('/stats', (req, res) => {
  const db = getDb();
  const dept = req.query.department || null;
  const dw = dept ? ' AND department = ?' : '';
  const dp = dept ? [dept] : [];
  const tdw = dept ? ' AND t.department = ?' : '';

  const totalTasks = db.prepare(`SELECT COUNT(*) as c FROM tasks WHERE 1=1${dw}`).get(...dp).c;
  const delayed    = db.prepare(`SELECT COUNT(*) as c FROM tasks WHERE status = 'Delayed'${dw}`).get(...dp).c;
  const completed  = db.prepare(`SELECT COUNT(*) as c FROM tasks WHERE status = 'Completed'${dw}`).get(...dp).c;
  const inProgress = db.prepare(`SELECT COUNT(*) as c FROM tasks WHERE status = 'In Progress'${dw}`).get(...dp).c;
  const blocked    = db.prepare(`SELECT COUNT(*) as c FROM tasks WHERE status = 'Blocked'${dw}`).get(...dp).c;
  const review     = db.prepare(`SELECT COUNT(*) as c FROM tasks WHERE status = 'Review'${dw}`).get(...dp).c;
  const todo       = db.prepare(`SELECT COUNT(*) as c FROM tasks WHERE status = 'To Do'${dw}`).get(...dp).c;

  const onSchedule = totalTasks > 0 ? Math.round(((totalTasks - delayed) / totalTasks) * 100) : 100;
  let projectHealth = 'Green';
  if (onSchedule < 50) projectHealth = 'Red';
  else if (onSchedule < 80) projectHealth = 'Amber';

  const delayReasons = db.prepare(`
    SELECT delay_reason as reason, COUNT(*) as count
    FROM tasks
    WHERE status = 'Delayed' AND delay_reason IS NOT NULL${dw}
    GROUP BY delay_reason
    ORDER BY count DESC
  `).all(...dp);

  const bottlenecks = db.prepare(`
    SELECT t.assigned_to as name, t.execution_type,
      COUNT(*) as total_tasks,
      SUM(CASE WHEN t.status = 'Delayed' THEN 1 ELSE 0 END) as delayed_tasks,
      SUM(COALESCE(t.delay_days, 0)) as total_delay_days
    FROM tasks t
    WHERE t.assigned_to IS NOT NULL${tdw}
    GROUP BY t.assigned_to
    HAVING delayed_tasks > 0
    ORDER BY delayed_tasks DESC, total_delay_days DESC
    LIMIT 5
  `).all(...dp);

  const recentActivity = db.prepare(`
    SELECT t.id, t.title, t.status, t.priority, t.assigned_to,
      p.name as project_name, t.updated_at
    FROM tasks t
    LEFT JOIN projects p ON p.id = t.project_id
    WHERE 1=1${tdw}
    ORDER BY t.updated_at DESC
    LIMIT 8
  `).all(...dp);

  const workload = db.prepare(`
    SELECT t.assigned_to as name,
      SUM(CASE WHEN t.status = 'In Progress' THEN 1 ELSE 0 END) as in_progress,
      SUM(CASE WHEN t.status = 'Delayed' THEN 1 ELSE 0 END) as delayed,
      SUM(CASE WHEN t.status = 'Blocked' THEN 1 ELSE 0 END) as blocked,
      SUM(CASE WHEN t.status = 'Completed' THEN 1 ELSE 0 END) as completed,
      SUM(CASE WHEN t.status = 'To Do' THEN 1 ELSE 0 END) as todo,
      COUNT(*) as total
    FROM tasks t
    WHERE t.assigned_to IS NOT NULL${tdw}
    GROUP BY t.assigned_to
    ORDER BY total DESC
  `).all(...dp);

  const statusBreakdown = [
    { name: 'To Do', value: todo, fill: '#6B7280' },
    { name: 'In Progress', value: inProgress, fill: '#3B82F6' },
    { name: 'Review', value: review, fill: '#8B5CF6' },
    { name: 'Blocked', value: blocked, fill: '#EF4444' },
    { name: 'Completed', value: completed, fill: '#10B981' },
    { name: 'Delayed', value: delayed, fill: '#F59E0B' },
  ].filter(s => s.value > 0);

  res.json({
    totalTasks, delayed, completed, inProgress, blocked, review, todo,
    scheduleVariance: onSchedule, projectHealth,
    delayReasons, bottlenecks, recentActivity, statusBreakdown, workload,
  });
});

router.get('/reports', (req, res) => {
  const db = getDb();

  const workload = db.prepare(`
    SELECT assigned_to as name,
      SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END) as in_progress,
      SUM(CASE WHEN status = 'Delayed' THEN 1 ELSE 0 END) as delayed,
      SUM(CASE WHEN status = 'Blocked' THEN 1 ELSE 0 END) as blocked,
      SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) as completed,
      SUM(CASE WHEN status = 'To Do' THEN 1 ELSE 0 END) as todo,
      COUNT(*) as total
    FROM tasks
    WHERE assigned_to IS NOT NULL
    GROUP BY assigned_to
    ORDER BY total DESC
  `).all();

  const deptStats = db.prepare(`
    SELECT department,
      COUNT(*) as total,
      SUM(CASE WHEN status='Completed' THEN 1 ELSE 0 END) as completed,
      SUM(CASE WHEN status='Delayed' THEN 1 ELSE 0 END) as delayed,
      SUM(CASE WHEN status='Blocked' THEN 1 ELSE 0 END) as blocked
    FROM tasks
    WHERE department IS NOT NULL
    GROUP BY department
    ORDER BY total DESC
  `).all();

  const overdue = db.prepare(`
    SELECT t.id, t.title, t.assigned_to, t.due_date, t.delay_days, t.status,
      p.name as project_name
    FROM tasks t
    LEFT JOIN projects p ON p.id = t.project_id
    WHERE t.due_date < date('now') AND t.status NOT IN ('Completed')
    ORDER BY t.delay_days DESC
    LIMIT 20
  `).all();

  res.json({ workload, deptStats, overdue });
});

module.exports = router;
