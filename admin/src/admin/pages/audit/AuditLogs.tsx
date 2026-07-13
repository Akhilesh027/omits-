import React, { useState, useEffect } from 'react';
import { auditService } from '../../services/audit.service';
import type { AuditLog } from '../../types/admin.types';
import AdminPageHeader from '../../components/AdminPageHeader';
import { ClipboardList, Trash2, RefreshCw } from 'lucide-react';

export const AuditLogs: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);

  const loadLogs = () => {
    setLogs(auditService.getLogs());
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const handleClearLogs = () => {
    if (confirm('Are you sure you want to clear audit logs from local storage?')) {
      localStorage.removeItem('lk_admin_audit_logs');
      loadLogs();
    }
  };

  return (
    <div className="space-y-6 text-left animate-fade-in">
      <AdminPageHeader
        title="Admin Audit Logs"
        description="View records of administrative actions, store approvals, and platform configuration updates."
        breadcrumbs={[{ label: 'Administration' }, { label: 'Audit Logs' }]}
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={loadLogs}
              className="flex items-center gap-1.5 px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all text-slate-700 dark:text-slate-350"
            >
              <RefreshCw size={14} /> Refresh
            </button>
            <button
              onClick={handleClearLogs}
              className="flex items-center gap-1.5 px-4 py-2 border border-red-200 dark:border-red-900/50 rounded-xl bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-450 text-sm font-semibold hover:bg-rose-100/50 dark:hover:bg-rose-905/30 transition-all"
            >
              <Trash2 size={14} /> Clear Logs
            </button>
          </div>
        }
      />

      {/* Logs Table / Timeline List */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl card-shadow overflow-hidden">
        {logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center text-slate-400">
            <ClipboardList size={48} className="text-slate-300 dark:text-slate-700" />
            <p className="mt-4 font-semibold text-slate-850 dark:text-slate-350">No audit logs recorded</p>
            <p className="text-sm text-slate-450 mt-1">Actions performed by admins will show up here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-slate-250 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Timestamp</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Administrator</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Action Description</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Module</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">Entity ID</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Changes (Old &rarr; New)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/30 dark:hover:bg-slate-800/5">
                    <td className="px-6 py-4 text-xs font-medium text-slate-500 dark:text-slate-450 whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-semibold text-slate-850 dark:text-slate-200 text-sm">{log.adminName}</p>
                        <p className="text-[10px] text-slate-450 capitalize font-medium">{log.adminRole.replace('_', ' ')}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-slate-800 dark:text-slate-250">
                      {log.action}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        {log.module}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs font-mono text-slate-500 dark:text-slate-450">
                      {log.entityId}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400">
                      {log.previousValue && log.newValue ? (
                        <div className="flex items-center gap-1.5 font-medium">
                          <span className="line-through px-1.5 py-0.5 rounded bg-slate-50 dark:bg-slate-950">{log.previousValue}</span>
                          <span>&rarr;</span>
                          <span className="font-bold text-brand-600 dark:text-brand-450 px-1.5 py-0.5 rounded bg-brand-50/50 dark:bg-brand-950/20">{log.newValue}</span>
                        </div>
                      ) : (
                        <span className="italic text-slate-400">N/A</span>
                      )}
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
};
export default AuditLogs;
