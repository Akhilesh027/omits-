import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

export const Unauthorized: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6 animate-fade-in text-left">
      <div className="p-4 bg-rose-500/10 rounded-full text-rose-500 border border-rose-500/20 mb-5">
        <ShieldAlert size={48} />
      </div>
      
      <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2 !my-0 !font-sans">
        Access Denied / Restricted Module
      </h2>
      
      <p className="text-slate-500 dark:text-slate-400 max-w-md mt-2 text-sm leading-relaxed">
        Your current administrator role does not have the necessary permissions to access this management module. Please contact platform Super Admins for credentials elevation.
      </p>

      <div className="mt-8 flex gap-4">
        <Link
          to="/admin/dashboard"
          className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-500 px-5 py-2.5 rounded-xl transition-all shadow-sm"
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
      </div>
    </div>
  );
};
export default Unauthorized;
