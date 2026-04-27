import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api';
import TaskForm from '../components/TaskForm';

export const STATUS_STYLES = {
  'To Do':      'bg-gray-100 text-gray-600',
  'In Progress':'bg-blue-100 text-blue-700',
  'Review':     'bg-purple-100 text-purple-700',
  'Blocked':    'bg-red-100 text-red-700',
  'Completed':  'bg-green-100 text-green-700',
  'Delayed':    'bg-amber-100 text-amber-700',
};

export const PRIORITY_STYLES = {
  Critical: 'text-red-600 bg-red-100',
  High:     'text-orange-600 bg-orange-100',
  Medium:   'text-yellow-700 bg-yellow-100',
  Low:      'text-green-600 bg-green-100',
};

const STATUSES = ['To Do', 'In Progress', 'Blocked', 'Review', 'Completed', 'Delayed'];
const DEPARTMENTS = ['Civil', 'Electrical', 'Plumbing', 'Finishing', 'Procurement', 'Admin', 'MEP'];

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();

  const role = localStorage.getItem('role');
  const userName = localStorage.getItem('userName') || '';
  const userDept = localStorage.getItem('userDept') || '';

  // Derive effective filters: apply role defaults if not already set in URL
  const urlAssignedTo = searchParams.get('assigned_to') || '';
  const urlDepartment = searchParams.get('department') || '';

  const effectiveAssignedTo = role === 'SiteEngineer' && !urlAssignedTo ? userName : urlAssignedTo;
  const effectiveDepartment = role === 'DeptHead' && !urlDepartment ? userDept : urlDepartment;

  const filters = {
    project_id:  searchParams.get('project_id') || '',
    status:      searchParams.get('status') || '',
    department:  effectiveDepartment,
    search:      searchParams.get('search') || '',
    assigned_to: effectiveAssignedTo,
  };

  const setFilter = (key, val) => {
    const next = new URLSearchParams(searchParams);
    if (val) next.set(key, val); else next.delete(key);
    setSearchParams(next);
  };

  const load = () => {
    setLoading(true);
    const params = {};
    if (filters.project_id)  params.project_id  = filters.project_id;
    if (filters.status)      params.status       = filters.status;
    if (filters.department)  params.department   = filters.department;
    if (filters.search)      params.search       = filters.search;
    if (filters.assigned_to) params.assigned_to  = filters.assigned_to;

    Promise.all([
      api.get('/tasks', { params }),
      api.get('/projects'),
    ])
      .then(([tr, pr]) => { setTasks(tr.data); setProjects(pr.data); })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [searchParams.toString(), effectiveAssignedTo, effectiveDepartment]);

  const openCreate = () => { setEditTask(null); setFormOpen(true); };
  const openEdit = (t) => { setEditTask(t); setFormOpen(true); };

  const handleDelete = async (id) => {
    if (!confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      load();
    } catch (err) {
      alert(err.response?.data?.error || 'Error deleting task');
    }
  };

  const canEdit = role === 'MD' || role === 'DeptHead' || role === 'SiteEngineer';
  const isSE = role === 'SiteEngineer';

  const pageTitle = isSE
    ? `My Tasks — ${userName}`
    : role === 'DeptHead'
    ? `${userDept} — Tasks`
    : 'All Tasks';

  const isMyTask = (task) => task.assigned_to === userName;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-jcb-black">{pageTitle}</h1>
          <p className="text-gray-500 text-sm mt-0.5">{tasks.length} tasks found</p>
        </div>
        {canEdit && (
          <button onClick={openCreate} className="btn-primary flex items-center gap-2">
            <span>+</span> New Task
          </button>
        )}
      </div>

      {/* SE context banner */}
      {isSE && (
        <div className="card bg-jcb-yellow-light border-jcb-yellow p-3 flex items-center justify-between">
          <p className="text-jcb-black text-sm font-medium">
            Showing tasks assigned to <strong>{userName}</strong>.
          </p>
          <button
            onClick={() => setFilter('assigned_to', '')}
            className="text-jcb-navy text-xs font-semibold hover:underline ml-4 flex-shrink-0"
          >
            View all tasks
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="card p-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <input
            className="input text-sm"
            placeholder="Search title, assignee…"
            value={filters.search}
            onChange={e => setFilter('search', e.target.value)}
          />
          <select
            className="input text-sm"
            value={filters.project_id}
            onChange={e => setFilter('project_id', e.target.value)}
          >
            <option value="">All Projects</option>
            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <select
            className="input text-sm"
            value={filters.status}
            onChange={e => setFilter('status', e.target.value)}
          >
            <option value="">All Statuses</option>
            {STATUSES.map(s => <option key={s}>{s}</option>)}
          </select>
          <select
            className="input text-sm"
            value={filters.department}
            onChange={e => setFilter('department', e.target.value)}
          >
            <option value="">All Departments</option>
            {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
          </select>
        </div>
      </div>

      {/* Task list */}
      {loading ? (
        <div className="flex justify-center h-40 items-center">
          <div className="animate-spin text-3xl">⚙️</div>
        </div>
      ) : tasks.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-4xl mb-3">📋</p>
          <p className="text-gray-500">No tasks found.</p>
          {canEdit && <button onClick={openCreate} className="btn-primary mt-4">Create First Task</button>}
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map(task => {
            const canEditThisTask = role === 'MD' || role === 'DeptHead' || (isSE && isMyTask(task));
            return (
              <div key={task.id} className="card hover:border-gray-300 transition-colors">
                <div className="flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className={`badge ${STATUS_STYLES[task.status] || 'bg-gray-100 text-gray-600'}`}>{task.status}</span>
                      <span className={`badge ${PRIORITY_STYLES[task.priority] || 'bg-gray-100 text-gray-600'}`}>{task.priority}</span>
                      {task.department && <span className="badge bg-gray-100 text-gray-600">{task.department}</span>}
                    </div>

                    <Link to={`/tasks/${task.id}`} className="font-semibold text-jcb-black hover:text-jcb-navy transition-colors line-clamp-1">
                      {task.title}
                    </Link>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5 text-xs text-gray-500">
                      {task.project_name && <span>📁 {task.project_name}</span>}
                      {task.assigned_to && <span>👤 {task.assigned_to}</span>}
                      {task.due_date && (
                        <span className={new Date(task.due_date) < new Date() && task.status !== 'Completed' ? 'text-red-500' : ''}>
                          📅 Due {task.due_date}
                        </span>
                      )}
                      {task.delay_days > 0 && <span className="text-amber-600">⚠️ {task.delay_days}d delay</span>}
                      {task.execution_type && <span>{task.execution_type === 'Sub-contractor' ? '🔧' : '🏢'} {task.execution_type}</span>}
                    </div>
                  </div>

                  <div className="flex gap-2 flex-shrink-0">
                    <Link to={`/tasks/${task.id}`} className="btn-secondary text-xs py-1.5 px-3">View</Link>
                    {canEditThisTask && (
                      <button onClick={() => openEdit(task)} className="btn-secondary text-xs py-1.5 px-3">Edit</button>
                    )}
                    {role === 'MD' && (
                      <button onClick={() => handleDelete(task.id)} className="btn-danger text-xs py-1.5 px-3">Del</button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {formOpen && (
        <TaskForm
          task={editTask}
          projects={projects}
          onClose={() => setFormOpen(false)}
          onSaved={() => { setFormOpen(false); load(); }}
        />
      )}
    </div>
  );
}
