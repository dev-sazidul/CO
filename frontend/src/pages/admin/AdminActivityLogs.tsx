import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { AdminActivityLog } from '../../types';
import { Activity, ShieldCheck, Clock, User, Search } from 'lucide-react';

export const AdminActivityLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<AdminActivityLog[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/settings/admin/activity-logs/')
      .then((res) => setLogs(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const filtered = logs.filter((log) => {
    const s = search.toLowerCase();
    return (
      log.action.toLowerCase().includes(s) ||
      log.target_type.toLowerCase().includes(s) ||
      log.admin_email?.toLowerCase().includes(s) ||
      log.details.toLowerCase().includes(s)
    );
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Administrative Activity Audit Logs</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Immutable audit record of all administrative decisions, price modifications, and balance adjustments
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search activity logs..."
            className="w-full bg-navy-900 border border-slate-700/80 rounded-xl py-2 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition-colors"
          />
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-navy-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-navy-950/80 border-b border-slate-800 text-slate-400 uppercase font-semibold">
              <tr>
                <th className="py-4 px-4">Date & Time</th>
                <th className="py-4 px-4">Administrator</th>
                <th className="py-4 px-4">Action</th>
                <th className="py-4 px-4">Target Entity</th>
                <th className="py-4 px-4">Operational Details</th>
                <th className="py-4 px-4">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium text-slate-300">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    No activity logs recorded yet.
                  </td>
                </tr>
              ) : (
                filtered.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-4 px-4 font-mono">
                      <p className="font-bold text-white">{new Date(log.created_at).toLocaleDateString()}</p>
                      <p className="text-[10px] text-slate-500">{new Date(log.created_at).toLocaleTimeString()}</p>
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-bold text-white">{log.admin_name || 'Admin'}</p>
                      <p className="text-[10px] text-slate-400 font-mono">{log.admin_email}</p>
                    </td>
                    <td className="py-4 px-4">
                      <span className="px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-300 border border-purple-500/20 font-mono font-semibold text-[11px]">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-4 px-4 font-mono text-slate-300">
                      {log.target_type} {log.target_id ? `(#${log.target_id.slice(0, 8)})` : ''}
                    </td>
                    <td className="py-4 px-4 text-slate-300 max-w-sm text-[11px] leading-relaxed">
                      {log.details}
                    </td>
                    <td className="py-4 px-4 font-mono text-slate-500 text-[11px]">
                      {log.ip_address || '127.0.0.1 (Local)'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
