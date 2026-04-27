import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import api from '../api';

const HEALTH_CONFIG = {
  Green: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-400', dot: 'bg-green-500' },
  Amber: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-400', dot: 'bg-amber-500' },
  Red:   { bg: 'bg-red-50',   text: 'text-red-700',   border: 'border-red-400',   dot: 'bg-red-500'   },
};

function StatCard({ label, value, sub, icon, highlight }) {
  return (
    <div className={`card-3d flex items-center gap-4 ${highlight ? 'border-jcb-yellow' : ''}`}>
      <div className="text-3xl">{icon}</div>
      <div>
        <p className="text-gray-500 text-sm">{label}</p>
        <p className={`text-2xl font-bold ${highlight ? 'text-jcb-navy' : 'text-jcb-black'}`}>{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const colors = {
    'To Do':      'bg-gray-100 text-gray-600',
    'In Progress':'bg-blue-100 text-blue-700',
    'Review':     'bg-purple-100 text-purple-700',
    'Blocked':    'bg-red-100 text-red-700',
    'Completed':  'bg-green-100 text-green-700',
    'Delayed':    'bg-amber-100 text-amber-700',
  };
  return <span className={`badge ${colors[status] || 'bg-gray-100 text-gray-600'}`}>{status}</span>;
}

function ApprovalInbox({ dept, title }) {
  const [tasks, setTasks] = useState([]);
  useEffect(() => {
    const params = { status: 'Review' };
    if (dept) params.department = dept;
    api.get('/tasks', { params }).then(r => setTasks(r.data)).catch(() => {});
  }, [dept]);

  return (
    <div className="card card-accent mb-6">
      <h2 className="text-lg font-bold text-jcb-black mb-3">⏳ {title}</h2>
      {tasks.length === 0 ? (
        <p className="text-green-600 text-sm font-medium">No tasks pending approval 🎉</p>
      ) : (
        <>
          <div className="space-y-2 mb-3">
            {tasks.slice(0, 5).map(t => (
              <Link
                key={t.id}
                to={`/tasks/${t.id}`}
                className="flex items-center justify-between hover:bg-gray-50 rounded-lg px-3 py-2 transition-colors group"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-jcb-black truncate group-hover:text-jcb-navy">{t.title}</p>
                  <p className="text-xs text-gray-400 truncate">{t.assigned_to} · {t.project_name}</p>
                </div>
                <span className="ml-3 text-xs text-purple-600 font-semibold flex-shrink-0">Review →</span>
              </Link>
            ))}
          </div>
          <Link to="/tasks?status=Review" className="text-jcb-navy text-xs font-semibold hover:underline">
            View all →
          </Link>
        </>
      )}
    </div>
  );
}

export default function Dashboard() {
  const role = localStorage.getItem('role');
  const userName = localStorage.getItem('userName') || '';
  const userDept = localStorage.getItem('userDept') || '';

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const url = role === 'DeptHead' && userDept
      ? `/dashboard/stats?department=${encodeURIComponent(userDept)}`
      : '/dashboard/stats';
    api.get(url)
      .then(r => setStats(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (role === 'SiteEngineer') return null;

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin text-4xl">⚙️</div>
    </div>
  );
  if (!stats) return <p className="text-red-500">Failed to load dashboard.</p>;

  const health = HEALTH_CONFIG[stats.projectHealth] || HEALTH_CONFIG.Amber;
  const isDeptHead = role === 'DeptHead';
  const pageTitle = isDeptHead ? `${userDept} Department` : 'Project Dashboard';
  const pageSubtitle = isDeptHead ? `${userName} · Dept Head` : 'Pragati Group · Pune · Live snapshot';

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-jcb-black">{pageTitle}</h1>
          <p className="text-gray-500 text-sm mt-0.5">{pageSubtitle}</p>
        </div>
        <div className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${health.bg} ${health.border}`}>
          <span className={`w-2.5 h-2.5 rounded-full ${health.dot} animate-pulse`} />
          <span className={`font-semibold text-sm ${health.text}`}>
            Project Health: {stats.projectHealth}
          </span>
        </div>
      </div>

      {/* Approval inbox — MD sees all depts, DeptHead sees their dept */}
      {role === 'MD' && (
        <ApprovalInbox dept={null} title="⚡ Action Required — Pending Approval (All Depts)" />
      )}
      {isDeptHead && (
        <ApprovalInbox dept={userDept} title="Pending Your Approval" />
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Schedule Variance" value={`${stats.scheduleVariance}%`} sub="Tasks on schedule" icon="📊" highlight />
        <StatCard label="Total Tasks" value={stats.totalTasks} sub="All projects" icon="📋" />
        <StatCard label="Delayed Tasks" value={stats.delayed} sub={`${stats.blocked} blocked`} icon="⚠️" />
        <StatCard label="Completed" value={stats.completed} sub={`${stats.inProgress} in progress`} icon="✅" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-lg font-semibold text-jcb-black mb-4 flex items-center gap-2">🕐 Delay Reason Analysis</h2>
          {stats.delayReasons.length === 0 ? (
            <p className="text-gray-400 text-sm">No delay reasons recorded.</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={stats.delayReasons} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E8E8" />
                <XAxis dataKey="reason" tick={{ fill: '#6B7280', fontSize: 11 }} />
                <YAxis tick={{ fill: '#6B7280', fontSize: 11 }} allowDecimals={false} />
                <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', border: '1px solid #E8E8E8', borderRadius: 8 }} labelStyle={{ color: '#1A1A1A' }} itemStyle={{ color: '#F59E0B' }} />
                <Bar dataKey="count" fill="#FFD000" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold text-jcb-black mb-4 flex items-center gap-2">🥧 Task Status Breakdown</h2>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={stats.statusBreakdown} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                {stats.statusBreakdown.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Pie>
              <Legend formatter={(value) => <span style={{ color: '#6B7280', fontSize: 12 }}>{value}</span>} />
              <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', border: '1px solid #E8E8E8', borderRadius: 8 }} itemStyle={{ color: '#1A1A1A' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Team Workload */}
      <div className="card">
        <h2 className="text-lg font-semibold text-jcb-black mb-4">👥 Team Workload</h2>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={stats.workload} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E8E8E8" />
            <XAxis dataKey="name" tick={{ fill: '#6B7280', fontSize: 11 }} />
            <YAxis tick={{ fill: '#6B7280', fontSize: 11 }} allowDecimals={false} />
            <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', border: '1px solid #E8E8E8', borderRadius: 8 }} labelStyle={{ color: '#1A1A1A' }} />
            <Legend formatter={(value) => <span style={{ color: '#6B7280', fontSize: 12 }}>{value}</span>} />
            <Bar dataKey="in_progress" name="In Progress" stackId="a" fill="#3B82F6" />
            <Bar dataKey="delayed"     name="Delayed"     stackId="a" fill="#F59E0B" />
            <Bar dataKey="blocked"     name="Blocked"     stackId="a" fill="#EF4444" />
            <Bar dataKey="completed"   name="Completed"   stackId="a" fill="#10B981" />
            <Bar dataKey="todo"        name="To Do"       stackId="a" fill="#6B7280" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-lg font-semibold text-jcb-black mb-4">🚧 Top Bottlenecks</h2>
          {stats.bottlenecks.length === 0 ? (
            <p className="text-gray-400 text-sm">No bottlenecks detected. All contractors on track!</p>
          ) : (
            <div className="space-y-3">
              {stats.bottlenecks.map((b, i) => (
                <div key={i} className="flex items-center justify-between bg-gray-50 rounded-lg px-4 py-3">
                  <div>
                    <p className="font-medium text-jcb-black">{b.name}</p>
                    <p className="text-xs text-gray-500">{b.execution_type} · {b.total_tasks} total tasks</p>
                  </div>
                  <div className="text-right">
                    <span className="text-red-500 font-bold text-lg">{b.delayed_tasks}</span>
                    <p className="text-xs text-gray-500">delayed · {b.total_delay_days}d total</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold text-jcb-black mb-4">🕑 Recent Activity</h2>
          <div className="space-y-2.5">
            {stats.recentActivity.map(task => (
              <Link key={task.id} to={`/tasks/${task.id}`} className="flex items-center justify-between hover:bg-gray-100 rounded-lg px-3 py-2 transition-colors group">
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-jcb-black truncate group-hover:text-jcb-navy transition-colors">{task.title}</p>
                  <p className="text-xs text-gray-400 truncate">{task.project_name}</p>
                </div>
                <div className="ml-3 flex-shrink-0">
                  <StatusBadge status={task.status} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
