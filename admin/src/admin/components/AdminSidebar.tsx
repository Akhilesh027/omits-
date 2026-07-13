import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';
import type { Permission } from '../types/admin.types';
import {
  LayoutDashboard,
  Store,
  Users,
  ShoppingBag,
  FolderTree,
  FileSpreadsheet,
  Settings,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Megaphone
} from 'lucide-react';


interface SidebarItem {
  label: string;
  path: string;
  icon: React.ComponentType<any>;
  permission?: Permission;
  badgeCount?: number;
}

interface SidebarSection {
  title: string;
  items: SidebarItem[];
}

interface AdminSidebarProps {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  pendingStoresCount?: number;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  collapsed,
  setCollapsed,
  pendingStoresCount = 0,
}) => {
  const { user, hasPermission } = useAdminAuth();

  const sections: SidebarSection[] = [
    {
      title: 'Overview',
      items: [
        { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard, permission: 'dashboard.view' },
      ],
    },
    {
      title: 'Marketplace',
      items: [
        { label: 'Local Stores', path: '/admin/stores', icon: Store, permission: 'stores.view', badgeCount: pendingStoresCount > 0 ? pendingStoresCount : undefined },
        { label: 'Users', path: '/admin/users', icon: Users, permission: 'users.view' },
        { label: 'Sellers', path: '/admin/sellers', icon: Users, permission: 'users.view' },
        { label: 'Classified Listings', path: '/admin/listings', icon: ShoppingBag, permission: 'listings.view' },
        { label: 'Store Products', path: '/admin/products', icon: ShoppingBag, permission: 'products.view' },
        { label: 'Categories', path: '/admin/categories', icon: FolderTree, permission: 'settings.view' },
      ],
    },
    {
      title: 'Revenue',
      items: [
        { label: 'Promotion Payments', path: '/admin/payments', icon: CreditCard, permission: 'payments.view' },
        { label: 'Advertisements', path: '/admin/advertisements', icon: Megaphone, permission: 'advertisements.view' },
      ],
    },
    {
      title: 'Administration',
      items: [
        { label: 'Audit Logs', path: '/admin/audit', icon: FileSpreadsheet, permission: 'audit.view' },
        { label: 'Settings', path: '/admin/settings', icon: Settings, permission: 'settings.view' },
      ],
    },
  ];

  // Filter sections and items based on permissions
  const filteredSections = sections
    .map((section) => {
      const items = section.items.filter((item) => {
        if (!item.permission) return true;
        return hasPermission(item.permission);
      });
      return { ...section, items };
    })
    .filter((section) => section.items.length > 0);

  return (
    <aside
      className={`fixed top-0 bottom-0 left-0 z-30 flex flex-col bg-slate-900 text-slate-400 border-r border-slate-800 transition-all duration-300 ${
        collapsed ? 'w-20' : 'w-68'
      } lg:translate-x-0 hidden lg:flex`}
    >
      {/* Sidebar Brand Header */}
      <div className="flex items-center justify-between h-[72px] px-5 border-b border-slate-800">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center text-white font-bold text-lg shadow-md shadow-brand-500/30">
              LK
            </div>
            <span className="font-bold text-white text-lg tracking-tight">LocalKart Admin</span>
          </div>
        )}
        {collapsed && (
          <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center text-white font-bold text-md mx-auto shadow-md shadow-brand-500/30">
            LK
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="rounded-lg p-1 text-slate-500 hover:bg-slate-800 hover:text-slate-300 transition-all"
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto py-5 px-3 space-y-6">
        {filteredSections.map((section, secIdx) => (
          <div key={secIdx} className="space-y-1.5">
            {!collapsed && (
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-600 px-3.5 mb-2.5 text-left">
                {section.title}
              </h4>
            )}
            <div className="space-y-0.5">
              {section.items.map((item, itemIdx) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={itemIdx}
                    to={item.path}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                        isActive
                          ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/25'
                          : 'hover:bg-slate-800 hover:text-slate-200'
                      }`
                    }
                  >
                    <Icon size={20} className="shrink-0" />
                    {!collapsed && (
                      <span className="flex-1 text-left truncate">{item.label}</span>
                    )}
                    {!collapsed && item.badgeCount !== undefined && (
                      <span className="inline-flex items-center justify-center w-5.5 h-5.5 rounded-full bg-rose-500 text-[10px] font-bold text-white leading-none shadow-sm animate-pulse">
                        {item.badgeCount}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Sidebar Footer */}
      {!collapsed && user && (
        <div className="p-4 border-t border-slate-800 flex items-center gap-3 bg-slate-950/20">
          <img
            src={user.avatarUrl}
            alt={user.name}
            className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700"
          />
          <div className="flex-1 min-w-0 text-left">
            <p className="text-sm font-semibold text-white truncate leading-none mb-1">
              {user.name}
            </p>
            <p className="text-xs text-slate-500 truncate leading-none capitalize">
              {user.role.replace('_', ' ')}
            </p>
          </div>
        </div>
      )}
    </aside>
  );
};
export default AdminSidebar;
