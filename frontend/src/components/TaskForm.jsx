import React, { useState, useEffect } from 'react';
import api from '../api';

const STATUSES = ['To Do', 'In Progress', 'Blocked', 'Review', 'Completed', 'Delayed'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
const DEPARTMENTS = ['Civil', 'Electrical', 'Plumbing', 'Finishing', 'Procurement', 'Admin', 'MEP'];
const DELAY_REASONS = [
  'Material delay', 'Labor shortage', 'Equipment breakdown',
  'Design change', 'Payment pending', 'Weather conditions',
  'Client approval pending', 'Regulatory delay', 'Other',
];
const EXECUTION_TYPES = ['Internal', 'Sub-contractor'];

const EMPTY = {
  title: '', description: '', project_id: '', tower: '', floor: '', zone: '',
  assigned_by: '', assigned_to: '', approver: '', department: '',
  priority: 'Medium', status: 'To Do', estimated_time: '', actual_time: '',
  start_date: '', due_date: '', blocked_by_task_id: '', execution_type: 'Internal',
  delay_reason: '', delay_days: '0',
};

function Field({ label, children, required }) {
  return (
    <div>
      <label className="label">{label}{required && <span className="text-red-400 ml-0.5">*</span>}</label>
      {children}
    </div>
  );
}

const SE_STATUSES = ['To Do', 'In Progress', 'Blocked', 'Review', 'Delayed'];

export default function TaskForm({ task, projects, onClose, onSaved }) {
  const [form, setForm] = useState(EMPTY);
  const [allTasks, setAllTasks] = useState([]);
  const [saving, setSaving] = useState(false);
  const role = localStorage.getItem('role');
  const isSE = role === 'SiteEngineer';
  const availableStatuses = isSE ? SE_STATUSES : STATUSES;

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title || '',
        description: task.description || '',
        project_id: task.project_id || '',
        tower: task.tower || '',
        floor: task.floor || '',
        zone: task.zone || '',
        assigned_by: task.assigned_by || '',
        assigned_to: task.assigned_to || '',
        approver: task.approver || '',
        department: task.department || '',
        priority: task.priority || 'Medium',
        status: task.status || 'To Do',
        estimated_time: task.estimated_time ?? '',
        actual_time: task.actual_time ?? '',
        start_date: task.start_date || '',
        due_date: task.due_date || '',
        blocked_by_task_id: task.blocked_by_task_id || '',
        execution_type: task.execution_type || 'Internal',
        delay_reason: task.delay_reason || '',
        delay_days: task.delay_days ?? '0',
      });
    }
    api.get('/tasks').then(r => setAllTasks(r.data)).catch(() => {});
  }, [task]);

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      project_id: form.project_id || null,
      blocked_by_task_id: form.blocked_by_task_id || null,
      estimated_time: form.estimated_time !== '' ? Number(form.estimated_time) : null,
      actual_time: form.actual_time !== '' ? Number(form.actual_time) : null,
      delay_days: Number(form.delay_days) || 0,
    };
    try {
      if (task) {
        await api.put(`/tasks/${task.id}`, payload);
      } else {
        await api.post('/tasks', payload);
      }
      onSaved();
    } catch (err) {
      alert(err.response?.data?.error || 'Error saving task');
    } finally {
      setSaving(false);
    }
  };

  const showDelayFields = form.status === 'Delayed';

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm px-4 py-6 overflow-y-auto">
      <div className="card w-full max-w-2xl shadow-2xl my-auto">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-jcb-black">
            {task ? '✏️ Edit Task' : '+ New Task'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-jcb-black text-2xl leading-none">×</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <Field label="Title" required>
            <input
              className="input"
              placeholder="e.g. Column Casting Floor 5"
              value={form.title}
              onChange={e => set('title', e.target.value)}
              required
            />
          </Field>

          {/* Description */}
          <Field label="Description">
            <textarea
              className="input min-h-[80px] resize-y"
              placeholder="Scope of work, notes, specifications…"
              value={form.description}
              onChange={e => set('description', e.target.value)}
            />
          </Field>

          {/* Project + Dept row */}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Project">
              <select className="input" value={form.project_id} onChange={e => set('project_id', e.target.value)}>
                <option value="">— Select Project —</option>
                {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </Field>
            <Field label="Department">
              <select className="input" value={form.department} onChange={e => set('department', e.target.value)}>
                <option value="">— Select —</option>
                {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
              </select>
            </Field>
          </div>

          {/* Location row */}
          <div className="grid grid-cols-3 gap-3">
            <Field label="Tower">
              <input className="input" placeholder="Tower A" value={form.tower} onChange={e => set('tower', e.target.value)} />
            </Field>
            <Field label="Floor">
              <input className="input" placeholder="e.g. 3" value={form.floor} onChange={e => set('floor', e.target.value)} />
            </Field>
            <Field label="Zone">
              <input className="input" placeholder="North Block" value={form.zone} onChange={e => set('zone', e.target.value)} />
            </Field>
          </div>

          {/* People row */}
          <div className="grid grid-cols-3 gap-3">
            <Field label="Assigned By">
              <input className="input" placeholder="Priya Kulkarni" value={form.assigned_by} onChange={e => set('assigned_by', e.target.value)} />
            </Field>
            <Field label="Assigned To">
              <input className="input" placeholder="Mahesh Jadhav" value={form.assigned_to} onChange={e => set('assigned_to', e.target.value)} />
            </Field>
            <Field label="Approver">
              <input className="input" placeholder="Priya Kulkarni" value={form.approver} onChange={e => set('approver', e.target.value)} />
            </Field>
          </div>

          {/* Status, Priority, Execution */}
          <div className="grid grid-cols-3 gap-3">
            <Field label="Status">
              <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
                {availableStatuses.map(s => <option key={s}>{s}</option>)}
              </select>
              {isSE && <p className="text-xs text-gray-400 mt-1">Completed is set by your Dept Head after approval.</p>}
            </Field>
            <Field label="Priority">
              <select className="input" value={form.priority} onChange={e => set('priority', e.target.value)}>
                {PRIORITIES.map(p => <option key={p}>{p}</option>)}
              </select>
            </Field>
            <Field label="Execution Type">
              <select className="input" value={form.execution_type} onChange={e => set('execution_type', e.target.value)}>
                {EXECUTION_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </Field>
          </div>

          {/* Dates row */}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Start Date">
              <input type="date" className="input" value={form.start_date} onChange={e => set('start_date', e.target.value)} />
            </Field>
            <Field label="Due Date">
              <input type="date" className="input" value={form.due_date} onChange={e => set('due_date', e.target.value)} />
            </Field>
          </div>

          {/* Time estimates */}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Estimated Time (days)">
              <input type="number" min="0" step="0.5" className="input" placeholder="5" value={form.estimated_time} onChange={e => set('estimated_time', e.target.value)} />
            </Field>
            <Field label="Actual Time (days)">
              <input type="number" min="0" step="0.5" className="input" placeholder="6" value={form.actual_time} onChange={e => set('actual_time', e.target.value)} />
            </Field>
          </div>

          {/* Blocked by */}
          <Field label="Blocked By Task">
            <select className="input" value={form.blocked_by_task_id} onChange={e => set('blocked_by_task_id', e.target.value)}>
              <option value="">— None —</option>
              {allTasks
                .filter(t => !task || t.id !== task.id)
                .map(t => <option key={t.id} value={t.id}>#{t.id} {t.title.substring(0, 50)}</option>)
              }
            </select>
          </Field>

          {/* Delay fields */}
          {showDelayFields && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 space-y-3">
              <p className="text-amber-700 text-sm font-semibold">⚠️ Delay Information</p>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Delay Reason">
                  <select className="input" value={form.delay_reason} onChange={e => set('delay_reason', e.target.value)}>
                    <option value="">— Select Reason —</option>
                    {DELAY_REASONS.map(r => <option key={r}>{r}</option>)}
                  </select>
                </Field>
                <Field label="Delay Days">
                  <input type="number" min="0" className="input" value={form.delay_days} onChange={e => set('delay_days', e.target.value)} />
                </Field>
              </div>
            </div>
          )}

          {/* Submit */}
          <div className="flex gap-3 pt-2">
            <button type="submit" className="btn-primary flex-1" disabled={saving}>
              {saving ? 'Saving…' : task ? 'Update Task' : 'Create Task'}
            </button>
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
