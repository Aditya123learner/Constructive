import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api';
import CommentSection from '../components/CommentSection';
import TaskForm from '../components/TaskForm';
import { STATUS_STYLES, PRIORITY_STYLES } from './Tasks';

const PIPELINE_STAGES = ['To Do', 'In Progress', 'Review', 'Completed'];

function StatusPipeline({ status }) {
  const activeIdx = PIPELINE_STAGES.indexOf(status);
  const isOffPipeline = activeIdx === -1;

  return (
    <div>
      <div className="flex items-center">
        {PIPELINE_STAGES.map((stage, i) => {
          const isPast    = activeIdx > i;
          const isCurrent = activeIdx === i;
          return (
            <React.Fragment key={stage}>
              <div className={`flex items-center justify-center px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${
                isCurrent  ? 'bg-jcb-yellow text-jcb-black shadow-sm' :
                isPast     ? 'bg-gray-400 text-white' :
                             'bg-gray-100 text-gray-400'
              }`}>
                {isPast && <span className="mr-1 text-xs">✓</span>}
                {stage}
              </div>
              {i < PIPELINE_STAGES.length - 1 && (
                <div className={`flex-1 h-px mx-1.5 ${isPast ? 'bg-gray-300' : 'bg-gray-200'}`} />
              )}
            </React.Fragment>
          );
        })}
      </div>
      {isOffPipeline && (
        <div className={`mt-3 rounded-lg px-3 py-2 text-xs font-semibold flex items-center gap-2 ${
          status === 'Delayed'
            ? 'bg-amber-50 text-amber-700 border border-amber-200'
            : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {status === 'Delayed' ? '⚠️ Task is Delayed — not in the main approval flow' : '⛔ Task is Blocked — waiting on a dependency'}
        </div>
      )}
    </div>
  );
}

function InfoRow({ label, value, highlight }) {
  if (!value && value !== 0) return null;
  return (
    <div className="flex justify-between items-start py-2 border-b border-gray-200 last:border-0">
      <span className="text-gray-500 text-sm">{label}</span>
      <span className={`text-sm font-medium text-right max-w-[60%] ${highlight ? 'text-amber-600' : 'text-jcb-black'}`}>
        {value}
      </span>
    </div>
  );
}

export default function TaskDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState([]);
  const [editOpen, setEditOpen] = useState(false);
  const [photoFile, setPhotoFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [reviewNote, setReviewNote] = useState('');
  const fileRef = useRef();
  const role = localStorage.getItem('role');
  const userName = localStorage.getItem('userName') || '';

  const load = () => {
    setLoading(true);
    Promise.all([
      api.get(`/tasks/${id}`),
      api.get('/projects'),
    ])
      .then(([tr, pr]) => { setTask(tr.data); setProjects(pr.data); })
      .catch(() => navigate('/tasks'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [id]);

  const handlePhotoUpload = async () => {
    if (!photoFile) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('photo', photoFile);
    try {
      const res = await api.post(`/tasks/${id}/photo`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setTask(res.data);
      setPhotoFile(null);
      fileRef.current.value = '';
    } catch (err) {
      alert(err.response?.data?.error || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleApprove = async () => {
    setActionLoading(true);
    try {
      const res = await api.post(`/tasks/${id}/approve`);
      setTask(res.data);
    } catch (err) {
      alert(err.response?.data?.error || 'Error approving task');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    setActionLoading(true);
    try {
      const res = await api.post(`/tasks/${id}/reject`);
      setTask(res.data);
    } catch (err) {
      alert(err.response?.data?.error || 'Error rejecting task');
    } finally {
      setActionLoading(false);
    }
  };

  const handleMarkInProgress = async () => {
    setActionLoading(true);
    try {
      const res = await api.put(`/tasks/${id}`, { ...task, status: 'In Progress' });
      setTask(res.data);
    } catch (err) {
      alert(err.response?.data?.error || 'Error updating task');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSubmitForReview = async () => {
    const note = prompt('Add a note for your Dept Head:', '');
    // null means user cancelled
    if (note === null) return;
    setActionLoading(true);
    try {
      const res = await api.put(`/tasks/${id}`, { ...task, status: 'Review' });
      setTask(res.data);
      if (note.trim()) {
        await api.post(`/comments/task/${id}`, {
          author: userName || 'Site Engineer',
          body: note.trim(),
        });
        setReviewNote(note.trim());
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Error submitting for review');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRaiseMaterialRequest = async () => {
    const matTitle = prompt('Material / item needed:', `Material Request for: ${task.title}`);
    if (!matTitle) return;
    try {
      await api.post('/tasks', {
        title: matTitle,
        description: `Material request linked to task #${task.id}: ${task.title}`,
        project_id: task.project_id,
        tower: task.tower,
        floor: task.floor,
        zone: task.zone,
        assigned_by: role,
        department: 'Procurement',
        priority: task.priority,
        status: 'To Do',
        execution_type: 'Internal',
        parent_task_id: task.id,
      });
      alert('Material request task created in Procurement!');
    } catch (err) {
      alert(err.response?.data?.error || 'Error creating material request');
    }
  };

  const handleWhatsApp = () => {
    const msg = `🚨 *Pragati Alert*\nTask: ${task.title}\nStatus: DELAYED\nReason: ${task.delay_reason || 'Not specified'}\nDelayed by: ${task.delay_days || 0} days\nProject: ${task.project_name || '-'}\nAssigned to: ${task.assigned_to || '-'}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const handleDelete = async () => {
    if (!confirm('Delete this task permanently?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      navigate('/tasks');
    } catch (err) {
      alert(err.response?.data?.error || 'Error deleting task');
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin text-4xl">⚙️</div>
    </div>
  );
  if (!task) return null;

  const isApprover = role === 'MD' || role === 'DeptHead';
  const isSE = role === 'SiteEngineer';
  const isMyTask = task.assigned_to === userName;
  const canEdit = role === 'MD' || role === 'DeptHead' || (isSE && isMyTask);
  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== 'Completed';

  return (
    <div className="space-y-5 max-w-5xl">
      <Link to="/tasks" className="text-gray-500 hover:text-jcb-black text-sm flex items-center gap-1">
        ← Back to Tasks
      </Link>

      {/* Pipeline card — sits above all content */}
      <div className="card">
        <p className="text-xs font-semibold text-gray-400 mb-3 uppercase tracking-wide">Workflow Status</p>
        <StatusPipeline status={task.status} />
      </div>

      {/* SE quick actions card — only for SE on their own tasks */}
      {isSE && isMyTask && task.status !== 'Completed' && (
        <div className="card card-accent">
          <p className="text-xs font-semibold text-gray-400 mb-3 uppercase tracking-wide">Your Actions</p>
          <div className="flex flex-wrap gap-3">
            {task.status === 'To Do' && (
              <button
                onClick={handleMarkInProgress}
                disabled={actionLoading}
                className="btn-primary flex items-center gap-2 text-sm px-5 py-2.5"
              >
                ▶ Mark In Progress
              </button>
            )}
            {task.status === 'In Progress' && (
              <button
                onClick={handleSubmitForReview}
                disabled={actionLoading}
                className="bg-purple-600 hover:bg-purple-700 text-white font-bold px-5 py-2.5 rounded-lg text-sm transition-colors shadow-sm disabled:opacity-50"
              >
                📋 Submit for Review
              </button>
            )}
            {task.status !== 'Completed' && (
              <button
                onClick={() => setEditOpen(true)}
                className="bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-800 font-semibold px-5 py-2.5 rounded-lg text-sm transition-colors"
              >
                ⚠️ Report Delay
              </button>
            )}
          </div>
        </div>
      )}

      {/* Title card */}
      <div className="card">
        <div className="flex flex-col md:flex-row md:items-start gap-4">
          <div className="flex-1">
            <div className="flex flex-wrap gap-2 mb-2">
              <span className={`badge ${STATUS_STYLES[task.status]}`}>{task.status}</span>
              <span className={`badge ${PRIORITY_STYLES[task.priority]}`}>{task.priority}</span>
              {task.department && <span className="badge bg-gray-100 text-gray-600">{task.department}</span>}
              {task.execution_type && (
                <span className="badge bg-gray-100 text-gray-600">
                  {task.execution_type === 'Sub-contractor' ? '🔧' : '🏢'} {task.execution_type}
                </span>
              )}
            </div>
            <h1 className="text-xl font-bold text-jcb-black">{task.title}</h1>
            {task.project_name && <p className="text-gray-500 text-sm mt-1">📁 {task.project_name}</p>}
            {task.description && <p className="text-gray-600 text-sm mt-3 leading-relaxed">{task.description}</p>}
          </div>

          {/* Action buttons — non-SE or non-primary actions */}
          <div className="flex flex-wrap gap-2">
            {canEdit && !isSE && (
              <button onClick={() => setEditOpen(true)} className="btn-secondary text-sm">✏️ Edit</button>
            )}
            {task.status === 'Delayed' && (
              <button onClick={handleWhatsApp} className="bg-green-600 hover:bg-green-500 text-white font-semibold px-3 py-2 rounded-lg text-sm transition-colors">
                📲 WhatsApp Alert
              </button>
            )}
            {(role === 'DeptHead' || role === 'MD') && (
              <button onClick={handleRaiseMaterialRequest} className="bg-purple-700 hover:bg-purple-600 text-white font-semibold px-3 py-2 rounded-lg text-sm transition-colors">
                📦 Material Request
              </button>
            )}
            {role === 'MD' && (
              <button onClick={handleDelete} className="btn-danger text-sm">🗑 Delete</button>
            )}
          </div>
        </div>

        {task.blocked_by_task_id && (
          <div className="mt-4 flex items-start gap-3 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
            <span className="text-red-500 text-lg">⛔</span>
            <div>
              <p className="text-red-700 font-semibold text-sm">This task is blocked</p>
              <p className="text-red-500 text-xs mt-0.5">
                Waiting on: <strong>{task.blocked_by_title || `Task #${task.blocked_by_task_id}`}</strong>
              </p>
            </div>
          </div>
        )}

        {isOverdue && (
          <div className="mt-3 flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3">
            <span className="text-amber-500 text-lg">⚠️</span>
            <div>
              <p className="text-amber-700 font-semibold text-sm">
                Overdue by {task.delay_days > 0 ? `${task.delay_days} days` : 'an unknown duration'}
              </p>
              {task.delay_reason && <p className="text-amber-600 text-xs mt-0.5">Reason: {task.delay_reason}</p>}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Details */}
        <div className="card">
          <h2 className="font-semibold text-jcb-black mb-3">📋 Task Details</h2>
          <div>
            <InfoRow label="Project"      value={task.project_name} />
            <InfoRow label="Tower"        value={task.tower} />
            <InfoRow label="Floor"        value={task.floor} />
            <InfoRow label="Zone"         value={task.zone} />
            <InfoRow label="Assigned By"  value={task.assigned_by} />
            <InfoRow label="Assigned To"  value={task.assigned_to} />
            <InfoRow label="Approver"     value={task.approver} />
            <InfoRow label="Start Date"   value={task.start_date} />
            <InfoRow label="Due Date"     value={task.due_date} highlight={isOverdue} />
            <InfoRow label="Est. Time"    value={task.estimated_time ? `${task.estimated_time} days` : null} />
            <InfoRow label="Actual Time"  value={task.actual_time ? `${task.actual_time} days` : null} />
            {task.delay_days > 0 && <InfoRow label="Delay Days"   value={`${task.delay_days} days`} highlight />}
            {task.delay_reason && <InfoRow label="Delay Reason" value={task.delay_reason} highlight />}
          </div>
        </div>

        {/* Workflow panel */}
        <div className="space-y-4">
          {task.status === 'Review' && (
            <div className="card border-purple-200">
              <h2 className="font-semibold text-purple-700 mb-3">🔍 Review Workflow</h2>
              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">Upload completion photo:</p>
                {task.photo_url ? (
                  <div>
                    <img src={task.photo_url} alt="Task photo" className="w-full max-h-48 object-cover rounded-lg border border-gray-200 mb-2" />
                    <p className="text-xs text-green-600">✅ Photo uploaded</p>
                  </div>
                ) : (
                  <p className="text-xs text-amber-600 mb-2">⚠️ Photo required for approval</p>
                )}
                <input ref={fileRef} type="file" accept="image/*" className="input text-sm" onChange={e => setPhotoFile(e.target.files[0])} />
                {photoFile && (
                  <button onClick={handlePhotoUpload} disabled={uploading} className="btn-primary w-full mt-2 text-sm">
                    {uploading ? 'Uploading…' : '📤 Upload Photo'}
                  </button>
                )}
              </div>

              {/* Approve/Reject — only isApprover (MD/DeptHead), never SE */}
              {isApprover && (
                <div className="border-t border-gray-200 pt-3">
                  <p className="text-sm text-gray-600 mb-2">Approver actions:</p>
                  <div className="flex gap-2">
                    <button
                      onClick={handleApprove}
                      disabled={actionLoading || !task.photo_url}
                      className="btn-primary flex-1 text-sm disabled:opacity-50"
                      title={!task.photo_url ? 'Photo required before approving' : ''}
                    >
                      ✅ Approve
                    </button>
                    <button onClick={handleReject} disabled={actionLoading} className="btn-danger flex-1 text-sm">
                      ❌ Reject
                    </button>
                  </div>
                  {!task.photo_url && <p className="text-xs text-amber-600 mt-1">Photo must be uploaded before approving.</p>}
                </div>
              )}
            </div>
          )}

          {task.status === 'Completed' && task.photo_url && (
            <div className="card border-green-200">
              <h2 className="font-semibold text-green-700 mb-2">📸 Completion Photo</h2>
              <img src={task.photo_url} alt="Completion" className="w-full max-h-48 object-cover rounded-lg border border-gray-200" />
            </div>
          )}

          {task.status === 'Delayed' && (
            <div className="card border-amber-200">
              <h2 className="font-semibold text-amber-700 mb-3">📲 WhatsApp Alert</h2>
              <div className="bg-gray-50 rounded-lg p-3 text-xs text-gray-600 font-mono whitespace-pre-wrap leading-relaxed mb-3">
{`🚨 Pragati Alert
Task: ${task.title}
Status: DELAYED
Reason: ${task.delay_reason || 'Not specified'}
Delayed by: ${task.delay_days || 0} days
Project: ${task.project_name || '-'}
Assigned to: ${task.assigned_to || '-'}`}
              </div>
              <button onClick={handleWhatsApp} className="bg-green-600 hover:bg-green-500 text-white font-semibold w-full py-2 rounded-lg text-sm transition-colors">
                Open in WhatsApp →
              </button>
            </div>
          )}

          {(role === 'DeptHead' || role === 'MD') && (
            <div className="card">
              <h2 className="font-semibold text-jcb-black mb-2">📦 Material Request</h2>
              <p className="text-gray-500 text-xs mb-3">Creates a linked task in Procurement department.</p>
              <button onClick={handleRaiseMaterialRequest} className="bg-purple-700 hover:bg-purple-600 text-white font-semibold w-full py-2 rounded-lg text-sm transition-colors">
                + Raise Material Request
              </button>
            </div>
          )}
        </div>
      </div>

      <CommentSection taskId={id} initialBody={reviewNote} />

      {task.subtasks?.length > 0 && (
        <div className="card">
          <h2 className="font-semibold text-jcb-black mb-4">🔗 Linked Sub-tasks ({task.subtasks.length})</h2>
          <div className="space-y-2">
            {task.subtasks.map(sub => (
              <div key={sub.id} className="flex items-center justify-between hover:bg-gray-100 rounded-lg px-3 py-2 transition-colors">
                <Link to={`/tasks/${sub.id}`} className="text-jcb-black hover:text-jcb-navy transition-colors text-sm font-medium flex-1 min-w-0 truncate">
                  {sub.title}
                </Link>
                <div className="flex items-center gap-2 ml-3 flex-shrink-0">
                  {sub.assigned_to && <span className="text-xs text-gray-500">{sub.assigned_to}</span>}
                  <span className={`badge ${STATUS_STYLES[sub.status] || 'bg-gray-100 text-gray-600'}`}>{sub.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {editOpen && (
        <TaskForm
          task={task}
          projects={projects}
          onClose={() => setEditOpen(false)}
          onSaved={() => { setEditOpen(false); load(); }}
        />
      )}
    </div>
  );
}
