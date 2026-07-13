import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dashboardService } from '../../services/dashboard.service';
import { storesService } from '../../services/stores.service';
import { auditService } from '../../services/audit.service';
import type { StoreDetails } from '../../types/store.types';
import type { AuditLog } from '../../types/admin.types';
import AdminPageHeader from '../../components/AdminPageHeader';
import AdminStatusBadge from '../../components/AdminStatusBadge';
import { 
  Users, 
  Store, 
  Clock, 
  TrendingUp, 
  FileCheck, 
  ChevronRight,
  RefreshCw
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import {
  mockUserGrowth,
  mockRevenueTrends
} from '../../data/dashboard.mock';


export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState(dashboardService.getStats());
  const [pendingStores, setPendingStores] = useState<StoreDetails[]>([]);
  const [recentLogs, setRecentLogs] = useState<AuditLog[]>([]);

  const loadData = () => {
    setStats(dashboardService.getStats());
    
    // Load stores pending approval
    const stores = storesService.getStores();
    const pending = stores.filter(s => s.status === 'Submitted' || s.status === 'Under Review');
    setPendingStores(pending.slice(0, 5)); // show top 5

    // Load recent audit logs
    const logs = auditService.getLogs();
    setRecentLogs(logs.slice(0, 6)); // show top 6
  };

  useEffect(() => {
    loadData();
    // Poll data for changes every 4 seconds
    const interval = setInterval(loadData, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleResetDemoData = () => {
    if (confirm('Are you sure you want to reset all mock data to defaults? This will erase store approval history.')) {
      storesService.resetDemoData();
    }
  };

  const statCards = [
    { label: 'Registered Users', value: stats.totalUsers.toLocaleString(), icon: Users, change: '+12.4%', color: 'from-blue-500/10 to-indigo-500/10 text-indigo-600 dark:text-indigo-400' },
    { label: 'Local Stores', value: stats.totalStores.toLocaleString(), icon: Store, change: `+${stats.totalStores - 1425} approved`, color: 'from-emerald-500/10 to-teal-500/10 text-emerald-600 dark:text-emerald-400' },
    { label: 'Pending Store Approvals', value: stats.pendingStores, icon: Clock, change: stats.pendingStores > 0 ? 'Action required' : 'All clear', color: stats.pendingStores > 0 ? 'from-amber-500/10 to-orange-500/10 text-amber-600 dark:text-amber-400 animate-pulse' : 'from-slate-100 to-slate-200 text-slate-500 dark:text-slate-400' },
    { label: 'Boost & Ad Revenue (Month)', value: `₹${stats.revenueThisMonth.toLocaleString()}`, icon: TrendingUp, change: '+18.2%', color: 'from-violet-500/10 to-purple-500/10 text-brand-600 dark:text-brand-400' },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <AdminPageHeader
        title="Admin Control Hub"
        description="Monitor marketplace activity, approve local store applications, and manage platform configurations."
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={loadData}
              className="flex items-center gap-2 px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all text-slate-700 dark:text-slate-300"
            >
              <RefreshCw size={14} /> Refresh
            </button>
            <button
              onClick={handleResetDemoData}
              className="flex items-center gap-2 px-4 py-2 border border-red-200 dark:border-red-900/50 rounded-xl bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-450 text-sm font-semibold hover:bg-rose-100/50 dark:hover:bg-rose-905/30 transition-all"
            >
              Reset Demo Data
            </button>
          </div>
        }
      />

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="flex items-center justify-between p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 card-shadow text-left">
              <div className="space-y-2">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{card.label}</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{card.value}</p>
                <span className={`inline-flex items-center text-xs font-semibold rounded-md`}>
                  {card.change}
                </span>
              </div>
              <div className={`p-4.5 rounded-2xl bg-gradient-to-br ${card.color}`}>
                <Icon size={24} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Approval Action Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Pending Stores List */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 card-shadow p-6 lg:col-span-2 flex flex-col text-left">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4 mb-4">
            <div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">Pending Store Applications</h3>
              <p className="text-xs text-slate-450 mt-0.5">Local shops waiting for platform review and documents verification.</p>
            </div>
            <Link to="/admin/stores" className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1">
              View all stores <ChevronRight size={14} />
            </Link>
          </div>

          <div className="flex-1 overflow-x-auto">
            {pendingStores.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <FileCheck size={48} className="text-slate-300 dark:text-slate-700" />
                <p className="mt-3 font-semibold text-slate-700 dark:text-slate-350">All Applications Processed</p>
                <p className="text-xs text-slate-400 mt-1">There are no pending stores requiring approval at this time.</p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800">
                    <th className="pb-3 text-xs font-bold text-slate-400 uppercase tracking-wider">Store ID</th>
                    <th className="pb-3 text-xs font-bold text-slate-400 uppercase tracking-wider">Store Details</th>
                    <th className="pb-3 text-xs font-bold text-slate-400 uppercase tracking-wider">Location</th>
                    <th className="pb-3 text-xs font-bold text-slate-400 uppercase tracking-wider">Status</th>
                    <th className="pb-3 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                  {pendingStores.map((store) => (
                    <tr key={store.id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                      <td className="py-4 text-sm font-semibold text-slate-400 dark:text-slate-500">{store.id}</td>
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={store.logo}
                            alt={store.name}
                            className="w-10 h-10 rounded-xl object-cover bg-slate-100 border border-slate-200 dark:border-slate-800"
                          />
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-slate-200">{store.name}</p>
                            <p className="text-xs text-slate-450">{store.category} • {store.ownerName}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 text-sm text-slate-600 dark:text-slate-400">
                        {store.city} ({store.primaryPincode})
                      </td>
                      <td className="py-4">
                        <AdminStatusBadge status={store.status} />
                      </td>
                      <td className="py-4 text-right">
                        <Link
                          to={`/admin/stores/${store.id}`}
                          className="inline-flex items-center gap-1 text-xs font-bold text-white bg-brand-600 px-3.5 py-1.5 rounded-xl hover:bg-brand-500 shadow-sm transition-all"
                        >
                          Review App
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Recent Audit Activity */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 card-shadow p-6 flex flex-col text-left">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-4 mb-4">
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Recent Activity Log</h3>
            <p className="text-xs text-slate-450 mt-0.5">Real-time moderation audit actions performed on the platform.</p>
          </div>

          <div className="flex-1 space-y-4">
            {recentLogs.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-6">No audit actions recorded</p>
            ) : (
              recentLogs.map((log) => (
                <div key={log.id} className="flex gap-3 text-sm">
                  <div className="shrink-0 w-2 h-2 rounded-full bg-brand-500 mt-1.5" />
                  <div className="flex-1">
                    <p className="text-slate-800 dark:text-slate-200 font-semibold leading-snug">
                      {log.action} <span className="text-xs text-slate-400 font-medium font-mono">({log.entityId})</span>
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Performed by <span className="font-medium text-slate-650 dark:text-slate-350">{log.adminName}</span> ({log.adminRole.replace('_', ' ')})
                    </p>
                    {log.previousValue && log.newValue && (
                      <p className="text-[11px] text-slate-400 mt-1">
                        <span className="line-through">{log.previousValue}</span> &rarr; <span className="text-brand-500 dark:text-brand-400 font-semibold">{log.newValue}</span>
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 text-[10px] text-slate-450">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))
            )}
          </div>

          <Link to="/admin/audit" className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline flex items-center justify-center gap-1">
            View complete audit logs <ChevronRight size={14} />
          </Link>
        </div>
      </div>

      {/* Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Revenue Chart */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 card-shadow p-6 text-left">
          <div className="mb-4">
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Promotion Revenue Growth</h3>
            <p className="text-xs text-slate-450 mt-0.5">Monthly platform earnings from listing boosts and sponsored store banners.</p>
          </div>
          <div className="h-80 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockRevenueTrends} margin={{ top: 20, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-850" />
                <XAxis dataKey="month" stroke="#94a3b8" />
                <YAxis tickFormatter={(val) => `₹${val / 1000}k`} stroke="#94a3b8" />
                <Tooltip 
                  formatter={(val: any) => [`₹${Number(val).toLocaleString()}`]}
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff' }}
                />
                <Legend />
                <Bar dataKey="boosts" name="Listing Boosts" fill="#6d28d9" radius={[4, 4, 0, 0]} />
                <Bar dataKey="ads" name="Banner Advertisements" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* User Growth & Stores by City */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 card-shadow p-6 text-left">
          <div className="mb-4">
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">User Base Expansion</h3>
            <p className="text-xs text-slate-450 mt-0.5">Total registered buyers vs store sellers active on the network.</p>
          </div>
          <div className="h-80 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockUserGrowth} margin={{ top: 20, right: 10, left: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorBuyers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorSellers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-850" />
                <XAxis dataKey="month" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff' }} />
                <Legend />
                <Area type="monotone" dataKey="buyers" name="Buyers" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorBuyers)" />
                <Area type="monotone" dataKey="sellers" name="Sellers" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorSellers)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
};
export default Dashboard;
