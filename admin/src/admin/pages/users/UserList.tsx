import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usersService } from '../../services/users.service';
import { useAdminAuth } from '../../context/AdminAuthContext';
import type { UserProfile } from '../../data/users.mock';
import AdminPageHeader from '../../components/AdminPageHeader';
import { Search, ShieldCheck, Ban, Check } from 'lucide-react';

export const UserList: React.FC = () => {
  const { user: currentAdmin } = useAdminAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const loadUsers = () => {
    setUsers(usersService.getUsers());
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleToggleVerification = (id: string) => {
    if (!currentAdmin) return;
    usersService.toggleUserVerification(id, currentAdmin);
    loadUsers();
  };

  const handleUpdateStatus = (id: string, nextStatus: 'active' | 'suspended' | 'blocked') => {
    if (!currentAdmin) return;
    const reason = prompt(`Enter reason for updating user status to ${nextStatus}:`);
    if (reason === null) return; // cancelled
    usersService.updateUserStatus(id, nextStatus, reason, currentAdmin);
    loadUsers();
  };

  const filteredUsers = users.filter((user) => {
    const matchesSearch = 
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase()) ||
      user.id.toLowerCase().includes(search.toLowerCase());

    const matchesType = typeFilter === 'All' || user.userType === typeFilter;
    const matchesStatus = statusFilter === 'All' || user.status === statusFilter;

    return matchesSearch && matchesType && matchesStatus;
  });

  return (
    <div className="space-y-6 text-left animate-fade-in">
      <AdminPageHeader
        title="User Accounts Directory"
        description="Monitor registered buyer profiles, audit activity logs, verify KYC flags, and manage platform access."
        breadcrumbs={[{ label: 'Marketplace' }, { label: 'Users' }]}
      />

      {/* Search Toolbar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-white dark:bg-slate-900 p-4.5 rounded-2xl border border-slate-200 dark:border-slate-800 card-shadow">
        <div className="relative flex-1">
          <Search size={16} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users by name, email, or user ID..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-850 outline-none focus:border-brand-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-brand-500 transition-all"
          />
        </div>

        <div className="flex items-center gap-3">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-850 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 outline-none focus:border-brand-500"
          >
            <option value="All">All User Types</option>
            <option value="buyer">Buyers</option>
            <option value="individual_seller">Individual Sellers</option>
            <option value="store_seller">Store Sellers</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-850 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 outline-none focus:border-brand-500"
          >
            <option value="All">All Statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="blocked">Blocked</option>
          </select>
        </div>
      </div>

      {/* Main Table view */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl card-shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">User ID</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Name & Contact</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Verification</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Listings Count</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/30 dark:hover:bg-slate-800/5">
                  <td className="px-6 py-4 text-sm font-semibold text-slate-400">{user.id}</td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-semibold text-slate-850 dark:text-slate-200 text-sm">{user.name}</p>
                      <p className="text-xs text-slate-450 mt-0.5">{user.email} • {user.phone}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="capitalize text-xs font-medium text-slate-655 dark:text-slate-400">
                      {user.userType.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleToggleVerification(user.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold border ${
                        user.verified
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
                          : 'bg-slate-50 text-slate-450 border-slate-200 dark:bg-slate-850 dark:text-slate-500 dark:border-slate-800'
                      }`}
                    >
                      <ShieldCheck size={14} />
                      {user.verified ? 'Verified' : 'Verify'}
                    </button>
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold text-slate-600 dark:text-slate-300">
                    {user.listingsCount} Listings
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider ${
                      user.status === 'active'
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-450'
                        : user.status === 'suspended'
                        ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-450'
                        : 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-455'
                    }`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <Link
                      to={`/admin/users/${user.id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline"
                    >
                      View Details
                    </Link>
                    {user.status === 'active' ? (
                      <button
                        onClick={() => handleUpdateStatus(user.id, 'suspended')}
                        className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/20 rounded-lg transition-colors"
                        title="Suspend User"
                      >
                        <Ban size={15} />
                      </button>
                    ) : (
                      <button
                        onClick={() => handleUpdateStatus(user.id, 'active')}
                        className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 rounded-lg transition-colors"
                        title="Reactivate User"
                      >
                        <Check size={15} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
export default UserList;
