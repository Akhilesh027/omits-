import React, { useState, useEffect } from 'react';
import { usersService } from '../../services/users.service';
import { useAdminAuth } from '../../context/AdminAuthContext';
import type { UserProfile } from '../../data/users.mock';
import AdminPageHeader from '../../components/AdminPageHeader';
import { Search, ShieldCheck, Check, Ban } from 'lucide-react';

export const SellerList: React.FC = () => {
  const { user: currentAdmin } = useAdminAuth();
  const [sellers, setSellers] = useState<UserProfile[]>([]);
  const [activeSellerTypeTab, setActiveSellerTypeTab] = useState<'individual_seller' | 'store_seller'>('individual_seller');
  const [search, setSearch] = useState('');

  const loadSellers = () => {
    const users = usersService.getUsers();
    const filtered = users.filter((u) => u.userType === 'individual_seller' || u.userType === 'store_seller');
    setSellers(filtered);
  };

  useEffect(() => {
    loadSellers();
  }, []);

  const handleToggleVerification = (id: string) => {
    if (!currentAdmin) return;
    usersService.toggleUserVerification(id, currentAdmin);
    loadSellers();
  };

  const handleToggleStatus = (id: string, currentStatus: string) => {
    if (!currentAdmin) return;
    const nextStatus = currentStatus === 'active' ? 'suspended' : 'active';
    usersService.updateUserStatus(id, nextStatus, 'Admin seller moderation update', currentAdmin);
    loadSellers();
  };

  const filteredSellers = sellers.filter((seller) => {
    const matchesTab = seller.userType === activeSellerTypeTab;
    const matchesSearch = 
      seller.name.toLowerCase().includes(search.toLowerCase()) ||
      seller.id.toLowerCase().includes(search.toLowerCase()) ||
      seller.city.toLowerCase().includes(search.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <div className="space-y-6 text-left animate-fade-in">
      <AdminPageHeader
        title="Seller Registration Dashboard"
        description="Verify individual and commercial shop merchant credentials, manage trade KYC profiles, and restrict listing permissions."
        breadcrumbs={[{ label: 'Marketplace' }, { label: 'Sellers' }]}
      />

      {/* Seller Type Selector Tabs */}
      <div className="flex border-b border-slate-250 dark:border-slate-800">
        <button
          onClick={() => setActiveSellerTypeTab('individual_seller')}
          className={`px-6 py-3 text-sm font-semibold border-b-2 transition-all ${
            activeSellerTypeTab === 'individual_seller'
              ? 'border-brand-500 text-brand-600 dark:text-brand-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
          }`}
        >
          Individual Sellers ({sellers.filter(s => s.userType === 'individual_seller').length})
        </button>
        <button
          onClick={() => setActiveSellerTypeTab('store_seller')}
          className={`px-6 py-3 text-sm font-semibold border-b-2 transition-all ${
            activeSellerTypeTab === 'store_seller'
              ? 'border-brand-500 text-brand-600 dark:text-brand-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
          }`}
        >
          Local Store Merchants ({sellers.filter(s => s.userType === 'store_seller').length})
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white dark:bg-slate-900 p-4.5 rounded-2xl border border-slate-200 dark:border-slate-800 card-shadow">
        <div className="relative">
          <Search size={16} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search sellers by name, city, or ID..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-850 outline-none focus:border-brand-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-brand-500 transition-all"
          />
        </div>
      </div>

      {/* Sellers List Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl card-shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Seller ID</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Name & Phone</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">City</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">KYC Status</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Items Uploaded</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
              {filteredSellers.map((seller) => (
                <tr key={seller.id} className="hover:bg-slate-50/30 dark:hover:bg-slate-800/5">
                  <td className="px-6 py-4 text-sm font-semibold text-slate-400">{seller.id}</td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-semibold text-slate-850 dark:text-slate-200 text-sm">{seller.name}</p>
                      <p className="text-xs text-slate-450 mt-0.5">{seller.phone}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">{seller.city}</td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleToggleVerification(seller.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold border transition-all ${
                        seller.verified
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-450'
                          : 'bg-slate-50 text-slate-450 border-slate-200 dark:bg-slate-850 dark:text-slate-500'
                      }`}
                    >
                      <ShieldCheck size={14} />
                      {seller.verified ? 'KYC Approved' : 'KYC Pending'}
                    </button>
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {seller.listingsCount + seller.storesCount} items
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider ${
                      seller.status === 'active'
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10'
                        : 'bg-rose-50 text-rose-700 dark:bg-rose-500/10'
                    }`}>
                      {seller.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button
                      onClick={() => handleToggleStatus(seller.id, seller.status)}
                      className={`inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl border transition-all ${
                        seller.status === 'active'
                          ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border-rose-200 dark:bg-rose-950/20'
                          : 'bg-emerald-50 text-emerald-750 hover:bg-emerald-100 border-emerald-200'
                      }`}
                    >
                      {seller.status === 'active' ? <Ban size={13} /> : <Check size={13} />}
                      {seller.status === 'active' ? 'Suspend' : 'Reactivate'}
                    </button>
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
export default SellerList;
