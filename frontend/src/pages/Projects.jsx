import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

const EMPTY_FORM = { name: '', tower: '', floor: '', zone: '' };

function Modal({ title, children, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
      <div className="card w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-jcb-black">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-jcb-black text-xl leading-none">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editProject, setEditProject] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const role = localStorage.getItem('role');

  const load = () => {
    setLoading(true);
    api.get('/projects')
      .then(r => setProjects(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditProject(null); setForm(EMPTY_FORM); setModalOpen(true); };
  const openEdit = (p) => {
    setEditProject(p);
    setForm({ name: p.name, tower: p.tower || '', floor: p.floor || '', zone: p.zone || '' });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editProject) {
        await api.put(`/projects/${editProject.id}`, form);
      } else {
        await api.post('/projects', form);
      }
      setModalOpen(false);
      load();
    } catch (err) {
      alert(err.response?.data?.error || 'Error saving project');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/projects/${id}`);
      setDeleteId(null);
      load();
    } catch (err) {
      alert(err.response?.data?.error || 'Error deleting project');
    }
  };

  const canEdit = role === 'MD' || role === 'DeptHead';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-jcb-black">Projects</h1>
          <p className="text-gray-500 text-sm mt-0.5">{projects.length} active projects</p>
        </div>
        {canEdit && (
          <button onClick={openCreate} className="btn-primary flex items-center gap-2">
            <span>+</span> New Project
          </button>
        )}
      </div>

      {/* Project grid */}
      {loading ? (
        <div className="flex justify-center h-40 items-center">
          <div className="animate-spin text-3xl">⚙️</div>
        </div>
      ) : projects.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-4xl mb-3">🏢</p>
          <p className="text-gray-500">No projects yet.</p>
          {canEdit && <button onClick={openCreate} className="btn-primary mt-4">Create First Project</button>}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map(p => (
            <div key={p.id} className="card hover:border-jcb-yellow transition-colors group">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="font-bold text-jcb-black text-lg group-hover:text-jcb-navy transition-colors">
                    {p.name}
                  </h3>
                  <p className="text-gray-500 text-sm mt-0.5">
                    {[p.tower, p.floor && `Floor ${p.floor}`, p.zone].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <span className="text-2xl ml-2">🏗️</span>
              </div>

              {/* Task stats */}
              <div className="flex gap-4 my-3 py-3 border-t border-b border-gray-200">
                <div className="text-center flex-1">
                  <p className="text-xl font-bold text-jcb-black">{p.total_tasks || 0}</p>
                  <p className="text-xs text-gray-500">Total</p>
                </div>
                <div className="text-center flex-1">
                  <p className="text-xl font-bold text-green-600">{p.completed_tasks || 0}</p>
                  <p className="text-xs text-gray-500">Done</p>
                </div>
                <div className="text-center flex-1">
                  <p className="text-xl font-bold text-amber-600">{p.delayed_tasks || 0}</p>
                  <p className="text-xs text-gray-500">Delayed</p>
                </div>
              </div>

              {/* Progress bar */}
              {p.total_tasks > 0 && (
                <div className="mb-3">
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>Progress</span>
                    <span>{Math.round((p.completed_tasks / p.total_tasks) * 100)}%</span>
                  </div>
                  <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-jcb-yellow rounded-full transition-all"
                      style={{ width: `${(p.completed_tasks / p.total_tasks) * 100}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="flex gap-2 mt-3">
                <Link
                  to={`/tasks?project_id=${p.id}`}
                  className="btn-secondary text-xs py-1.5 flex-1 text-center"
                >
                  View Tasks
                </Link>
                {canEdit && (
                  <>
                    <button onClick={() => openEdit(p)} className="btn-secondary text-xs py-1.5 px-3">
                      Edit
                    </button>
                    <button
                      onClick={() => setDeleteId(p.id)}
                      className="btn-danger text-xs py-1.5 px-3"
                    >
                      Del
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <Modal title={editProject ? 'Edit Project' : 'New Project'} onClose={() => setModalOpen(false)}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Project Name *</label>
              <input
                className="input"
                placeholder="e.g. Pragati Heights Phase 2"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Tower</label>
                <input
                  className="input"
                  placeholder="e.g. Tower A"
                  value={form.tower}
                  onChange={e => setForm(f => ({ ...f, tower: e.target.value }))}
                />
              </div>
              <div>
                <label className="label">Floor</label>
                <input
                  className="input"
                  placeholder="e.g. 1-20 or G+12"
                  value={form.floor}
                  onChange={e => setForm(f => ({ ...f, floor: e.target.value }))}
                />
              </div>
            </div>
            <div>
              <label className="label">Zone</label>
              <input
                className="input"
                placeholder="e.g. North Block, East Wing"
                value={form.zone}
                onChange={e => setForm(f => ({ ...f, zone: e.target.value }))}
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" className="btn-primary flex-1" disabled={saving}>
                {saving ? 'Saving…' : editProject ? 'Update' : 'Create Project'}
              </button>
              <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1">
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete confirmation */}
      {deleteId && (
        <Modal title="Delete Project?" onClose={() => setDeleteId(null)}>
          <p className="text-gray-600 mb-5">
            This will delete the project. Tasks inside will remain but lose their project link.
          </p>
          <div className="flex gap-3">
            <button onClick={() => handleDelete(deleteId)} className="btn-danger flex-1">
              Yes, Delete
            </button>
            <button onClick={() => setDeleteId(null)} className="btn-secondary flex-1">
              Cancel
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
