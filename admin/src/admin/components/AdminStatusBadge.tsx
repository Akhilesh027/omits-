import React from 'react';

interface AdminStatusBadgeProps {
  status: string;
}

export const AdminStatusBadge: React.FC<AdminStatusBadgeProps> = ({ status }) => {
  let badgeStyles = 'bg-slate-100 text-slate-800 dark:bg-slate-800/40 dark:text-slate-400';

  switch (status) {
    case 'Approved':
    case 'Live':
      badgeStyles = 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20';
      break;
    case 'Submitted':
    case 'Pending':
    case 'Pending Review':
      badgeStyles = 'bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20';
      break;
    case 'Under Review':
      badgeStyles = 'bg-violet-50 text-violet-700 border border-violet-200 dark:bg-violet-500/10 dark:text-violet-400 dark:border-violet-500/20';
      break;
    case 'Changes Requested':
      badgeStyles = 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20';
      break;
    case 'Rejected':
    case 'Suspended':
    case 'Expired':
    case 'Reported':
      badgeStyles = 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20';
      break;
    case 'Draft':
    case 'Closed':
    case 'Archived':
    case 'Sold':
    case 'Deleted':
      badgeStyles = 'bg-slate-50 text-slate-600 border border-slate-200 dark:bg-slate-800/50 dark:text-slate-400 dark:border-slate-800';
      break;
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide ${badgeStyles}`}>
      {status}
    </span>
  );
};
export default AdminStatusBadge;
