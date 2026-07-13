import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { storesService } from '../../services/stores.service';
import { useAdminAuth } from '../../context/AdminAuthContext';
import type { StoreDetails } from '../../types/store.types';
import AdminPageHeader from '../../components/AdminPageHeader';
import AdminStatusBadge from '../../components/AdminStatusBadge';
import { 
  Search, 
  Filter, 
  MapPin, 
  Star, 
  ShieldCheck, 
  ChevronLeft, 
  ChevronRight,
  SlidersHorizontal
} from 'lucide-react';

export const StoreList: React.FC = () => {
  const { user } = useAdminAuth();
  const [stores, setStores] = useState<StoreDetails[]>([]);
  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedStatusTab, setSelectedStatusTab] = useState<string>('All');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const loadStores = () => {
    setStores(storesService.getStores());
  };

  useEffect(() => {
    loadStores();
  }, []);

  const handleToggleVerification = (id: string) => {
    if (!user) return;
    try {
      storesService.toggleStoreVerification(id, user);
      loadStores();
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleFeatured = (id: string) => {
    if (!user) return;
    try {
      storesService.toggleStoreFeatured(id, user);
      loadStores();
    } catch (err) {
      console.error(err);
    }
  };

  // Status tabs setup
  const tabs = [
    { label: 'All Stores', value: 'All' },
    { label: 'Pending Review', value: 'Submitted' },
    { label: 'Under Review', value: 'Under Review' },
    { label: 'Approved', value: 'Approved' },
    { label: 'Changes Requested', value: 'Changes Requested' },
    { label: 'Rejected', value: 'Rejected' },
    { label: 'Suspended', value: 'Suspended' },
  ];

  // Cities and Categories list for filters
  const cities = ['All', ...Array.from(new Set(stores.map(s => s.city)))];
  const categories = ['All', ...Array.from(new Set(stores.map(s => s.category)))];

  // Filtering Logic
  const filteredStores = stores.filter((store) => {
    const matchesSearch = 
      store.name.toLowerCase().includes(search.toLowerCase()) ||
      store.ownerName.toLowerCase().includes(search.toLowerCase()) ||
      store.id.toLowerCase().includes(search.toLowerCase());

    const matchesCity = cityFilter === 'All' || store.city === cityFilter;
    const matchesCategory = categoryFilter === 'All' || store.category === categoryFilter;
    const matchesStatus = selectedStatusTab === 'All' || store.status === selectedStatusTab;

    return matchesSearch && matchesCity && matchesCategory && matchesStatus;
  });

  // Pagination Logic
  const totalItems = filteredStores.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const paginatedStores = filteredStores.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, cityFilter, categoryFilter, selectedStatusTab]);

  return (
    <div className="space-y-6 text-left animate-fade-in">
      <AdminPageHeader
        title="Local Stores Directory"
        description="Approve new store submissions, update details, feature premium stores, and manage local seller credentials."
        breadcrumbs={[{ label: 'Marketplace' }, { label: 'Stores' }]}
      />

      {/* Status Filter Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 overflow-x-auto pb-px scrollbar-none">
        {tabs.map((tab) => {
          const tabCount = stores.filter(
            s => tab.value === 'All' || s.status === tab.value
          ).length;

          return (
            <button
              key={tab.value}
              onClick={() => setSelectedStatusTab(tab.value)}
              className={`px-4.5 py-3 text-sm font-semibold whitespace-nowrap transition-all border-b-2 ${
                selectedStatusTab === tab.value
                  ? 'border-brand-500 text-brand-600 dark:text-brand-400 font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-350'
              }`}
            >
              {tab.label}
              <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-semibold ${
                selectedStatusTab === tab.value
                  ? 'bg-brand-100 text-brand-700 dark:bg-brand-950 dark:text-brand-300'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
              }`}>
                {tabCount}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-white dark:bg-slate-900 p-4.5 rounded-2xl border border-slate-200 dark:border-slate-800 card-shadow">
        <div className="relative flex-1">
          <Search size={16} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by store name, owner, or ID..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-850 outline-none focus:border-brand-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-brand-500 transition-all"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3.5">
          {/* City Filter */}
          <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-500">
            <MapPin size={16} />
            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-850 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 outline-none focus:border-brand-500"
            >
              <option value="All">All Cities</option>
              {cities.filter(c => c !== 'All').map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-500">
            <SlidersHorizontal size={16} />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-850 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 outline-none focus:border-brand-500"
            >
              <option value="All">All Categories</option>
              {categories.filter(c => c !== 'All').map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Table / Mobile Card Layout */}
      {paginatedStores.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl card-shadow text-center">
          <Filter size={48} className="text-slate-300 dark:text-slate-700" />
          <p className="mt-4 text-lg font-semibold text-slate-850 dark:text-slate-350">No matching stores found</p>
          <p className="text-sm text-slate-400 mt-1">Try adjusting your filter options or search term.</p>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden lg:block bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl card-shadow overflow-hidden">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Store ID</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Store Name</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Owner</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Location</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Verification</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Featured</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 dark:divide-slate-800/60">
                {paginatedStores.map((store) => (
                  <tr key={store.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-800/10">
                    <td className="px-6 py-4.5 text-sm font-semibold text-slate-450">{store.id}</td>
                    <td className="px-6 py-4.5">
                      <div className="flex items-center gap-3">
                        <img src={store.logo} alt={store.name} className="w-10 h-10 rounded-xl object-cover border border-slate-200 dark:border-slate-800" />
                        <span className="font-semibold text-slate-900 dark:text-slate-200">{store.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4.5 text-sm text-slate-700 dark:text-slate-300">{store.ownerName}</td>
                    <td className="px-6 py-4.5 text-sm text-slate-600 dark:text-slate-400">{store.category}</td>
                    <td className="px-6 py-4.5 text-sm text-slate-600 dark:text-slate-400">
                      <div>{store.city}</div>
                      <div className="text-xs text-slate-450">{store.primaryPincode}</div>
                    </td>
                    <td className="px-6 py-4.5">
                      <button
                        onClick={() => handleToggleVerification(store.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                          store.verified
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
                            : 'bg-slate-50 text-slate-500 border-slate-200 dark:bg-slate-850 dark:text-slate-400 dark:border-slate-800'
                        }`}
                      >
                        <ShieldCheck size={14} />
                        {store.verified ? 'Verified' : 'Unverified'}
                      </button>
                    </td>
                    <td className="px-6 py-4.5">
                      <button
                        onClick={() => handleToggleFeatured(store.id)}
                        className={`p-2 rounded-xl border transition-all ${
                          store.featured
                            ? 'bg-amber-50 text-amber-500 border-amber-200 dark:bg-amber-500/15 dark:border-amber-500/30'
                            : 'bg-slate-50 text-slate-400 border-slate-200 dark:bg-slate-850 dark:text-slate-600 dark:border-slate-800'
                        }`}
                      >
                        <Star size={16} fill={store.featured ? 'currentColor' : 'none'} />
                      </button>
                    </td>
                    <td className="px-6 py-4.5">
                      <AdminStatusBadge status={store.status} />
                    </td>
                    <td className="px-6 py-4.5 text-right">
                      <Link
                        to={`/admin/stores/${store.id}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 bg-brand-50 hover:bg-brand-100 dark:text-brand-400 dark:bg-brand-950/40 dark:hover:bg-brand-950/80 px-3.5 py-2 rounded-xl transition-all"
                      >
                        Review
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List View */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:hidden">
            {paginatedStores.map((store) => (
              <div key={store.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 card-shadow flex flex-col gap-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <img src={store.logo} alt={store.name} className="w-12 h-12 rounded-2xl object-cover border border-slate-200 dark:border-slate-800" />
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white leading-tight">{store.name}</h4>
                      <p className="text-xs text-slate-450 mt-0.5">{store.category} • {store.id}</p>
                    </div>
                  </div>
                  <AdminStatusBadge status={store.status} />
                </div>

                <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-xs border-t border-b border-slate-100 dark:border-slate-800 py-3.5 my-1 text-left">
                  <div>
                    <p className="text-slate-450 uppercase font-semibold tracking-wider text-[10px]">Owner</p>
                    <p className="font-medium text-slate-800 dark:text-slate-300 mt-0.5">{store.ownerName}</p>
                  </div>
                  <div>
                    <p className="text-slate-450 uppercase font-semibold tracking-wider text-[10px]">Location</p>
                    <p className="font-medium text-slate-800 dark:text-slate-300 mt-0.5">{store.city} ({store.primaryPincode})</p>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-1">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleToggleVerification(store.id)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all ${
                        store.verified
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400'
                          : 'bg-slate-50 text-slate-500 border-slate-200 dark:bg-slate-850 dark:text-slate-400 dark:border-slate-800'
                      }`}
                    >
                      <ShieldCheck size={13} />
                      {store.verified ? 'Verified' : 'Verify'}
                    </button>
                    
                    <button
                      onClick={() => handleToggleFeatured(store.id)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all ${
                        store.featured
                          ? 'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400'
                          : 'bg-slate-50 text-slate-500 border-slate-200 dark:bg-slate-850 dark:text-slate-400 dark:border-slate-800'
                      }`}
                    >
                      <Star size={13} fill={store.featured ? 'currentColor' : 'none'} />
                      {store.featured ? 'Featured' : 'Feature'}
                    </button>
                  </div>

                  <Link
                    to={`/admin/stores/${store.id}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-white bg-brand-600 hover:bg-brand-500 px-4 py-2 rounded-xl transition-all"
                  >
                    Review Application
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 pt-6">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Showing <span className="font-semibold text-slate-700 dark:text-slate-350">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
                <span className="font-semibold text-slate-700 dark:text-slate-350">
                  {Math.min(currentPage * itemsPerPage, totalItems)}
                </span>{' '}
                of <span className="font-semibold text-slate-700 dark:text-slate-350">{totalItems}</span> stores
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="rounded-xl border border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-900 p-2 text-slate-650 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 px-1.5">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="rounded-xl border border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-900 p-2 text-slate-650 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
export default StoreList;
