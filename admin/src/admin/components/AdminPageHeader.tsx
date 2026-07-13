import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { Link } from 'react-router-dom';

interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface AdminPageHeaderProps {
  title: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  actions?: React.ReactNode;
}

export const AdminPageHeader: React.FC<AdminPageHeaderProps> = ({
  title,
  description,
  breadcrumbs = [],
  actions,
}) => {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-8 animate-fade-in">
      <div>
        {/* Breadcrumbs */}
        {breadcrumbs.length > 0 && (
          <nav className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 mb-2">
            <Link to="/admin/dashboard" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors flex items-center">
              <Home size={14} />
            </Link>
            {breadcrumbs.map((item, idx) => (
              <React.Fragment key={idx}>
                <ChevronRight size={12} className="text-slate-400" />
                {item.path ? (
                  <Link to={item.path} className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
                    {item.label}
                  </Link>
                ) : (
                  <span className="text-slate-700 dark:text-slate-200 font-medium">{item.label}</span>
                )}
              </React.Fragment>
            ))}
          </nav>
        )}

        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white !my-0 !font-sans !text-left">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 text-left">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex items-center gap-3 mt-4 md:mt-0">
          {actions}
        </div>
      )}
    </div>
  );
};
export default AdminPageHeader;
