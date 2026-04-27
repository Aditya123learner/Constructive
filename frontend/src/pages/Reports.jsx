import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { STATUS_STYLES } from './Tasks';

export default function Reports() {
  const role = localStorage.getItem('role');
  if (role === 'SiteEngineer') return (
    <div className="card text-center py-16">
      <p className="text-4xl mb-3">🔒</p>
      <p className="text-jcb-black font-bold text-lg">Reports not available</p>
      <p className="text-gray-500 text-sm mt-2">Site Engineers do not have access to reports.</p>
    </div>
  );

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/reports')
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin text-4xl">⚙️</div>
    </div>
  );
  if (!data) return <p className="text-red-500">Failed to load reports.</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-jcb-black">Reports</h1>
        <p className="text-gray-500 text-sm mt-0.5">Workload, department summary, and overdue tasks</p>
      </div>

      {/* Section 1: Person-wise Workload */}
      <div className="card">
        <h2 className="text-lg font-semibold text-jcb-black mb-4">👥 Person-wise Workload</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-gray-500 text-left">
                <th className="pb-2 pr-4 font-medium">Name</th>
                <th className="pb-2 pr-4 font-medium text-right">Total</th>
                <th className="pb-2 pr-4 font-medium text-right">In Progress</th>
                <th className="pb-2 pr-4 font-medium text-right">Delayed</th>
                <th className="pb-2 pr-4 font-medium text-right">Blocked</th>
                <th className="pb-2 font-medium text-right">Completed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {data.workload.map((row, i) => (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="py-2.5 pr-4 font-medium text-jcb-black">{row.name}</td>
                  <td className="py-2.5 pr-4 text-right text-gray-600">{row.total}</td>
                  <td className="py-2.5 pr-4 text-right text-blue-600">{row.in_progress}</td>
                  <td className={`py-2.5 pr-4 text-right font-semibold ${row.delayed > 0 ? 'text-amber-600' : 'text-gray-400'}`}>
                    {row.delayed}
                  </td>
                  <td className={`py-2.5 pr-4 text-right font-semibold ${row.blocked > 0 ? 'text-red-500' : 'text-gray-400'}`}>
                    {row.blocked}
                  </td>
                  <td className="py-2.5 text-right text-green-600">{row.completed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 2: Department Summary */}
      <div className="card">
        <h2 className="text-lg font-semibold text-jcb-black mb-4">🏗️ Department Summary</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-gray-500 text-left">
                <th className="pb-2 pr-4 font-medium">Dept</th>
                <th className="pb-2 pr-4 font-medium text-right">Total</th>
                <th className="pb-2 pr-4 font-medium text-right">Completed</th>
                <th className="pb-2 pr-4 font-medium">% Done</th>
                <th className="pb-2 pr-4 font-medium text-right">Delayed</th>
                <th className="pb-2 font-medium text-right">Blocked</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {data.deptStats.map((row, i) => {
                const pct = row.total > 0 ? Math.round((row.completed / row.total) * 100) : 0;
                return (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="py-2.5 pr-4 font-medium text-jcb-black">{row.department}</td>
                    <td className="py-2.5 pr-4 text-right text-gray-600">{row.total}</td>
                    <td className="py-2.5 pr-4 text-right text-green-600">{row.completed}</td>
                    <td className="py-2.5 pr-4">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                          <div className="h-full bg-green-500 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-gray-600 w-8 text-right">{pct}%</span>
                      </div>
                    </td>
                    <td className={`py-2.5 pr-4 text-right font-semibold ${row.delayed > 0 ? 'text-amber-600' : 'text-gray-400'}`}>
                      {row.delayed}
                    </td>
                    <td className={`py-2.5 text-right font-semibold ${row.blocked > 0 ? 'text-red-500' : 'text-gray-400'}`}>
                      {row.blocked}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 3: Overdue Tasks */}
      <div className="card">
        <h2 className="text-lg font-semibold text-jcb-black mb-4">⚠️ Overdue Tasks</h2>
        {data.overdue.length === 0 ? (
          <p className="text-gray-400 text-sm">No overdue tasks. Everything is on schedule!</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500 text-left">
                  <th className="pb-2 pr-4 font-medium">Task</th>
                  <th className="pb-2 pr-4 font-medium">Assigned To</th>
                  <th className="pb-2 pr-4 font-medium">Due Date</th>
                  <th className="pb-2 pr-4 font-medium text-right">Delay Days</th>
                  <th className="pb-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {data.overdue.map((row, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="py-2.5 pr-4">
                      <Link to={`/tasks/${row.id}`} className="text-jcb-black hover:text-jcb-navy transition-colors font-medium">
                        {row.title}
                      </Link>
                      {row.project_name && (
                        <p className="text-xs text-gray-400 mt-0.5">{row.project_name}</p>
                      )}
                    </td>
                    <td className="py-2.5 pr-4 text-gray-600">{row.assigned_to || '—'}</td>
                    <td className="py-2.5 pr-4 text-gray-600">{row.due_date}</td>
                    <td className="py-2.5 pr-4 text-right font-semibold text-red-500">
                      {row.delay_days > 0 ? `${row.delay_days}d` : '—'}
                    </td>
                    <td className="py-2.5">
                      <span className={`badge ${STATUS_STYLES[row.status] || 'bg-gray-100 text-gray-600'}`}>
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
