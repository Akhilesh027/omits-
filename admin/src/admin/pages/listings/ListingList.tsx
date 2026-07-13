import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { listingsService } from '../../services/listings.service';
import { useAdminAuth } from '../../context/AdminAuthContext';
import type { ClassifiedListing, ListingStatus } from '../../types/listing.types';
import AdminPageHeader from '../../components/AdminPageHeader';
import AdminStatusBadge from '../../components/AdminStatusBadge';
import AdminConfirmDialog from '../../components/AdminConfirmDialog';
import { Search, Star, X, ShieldAlert } from 'lucide-react';

export const ListingList: React.FC = () => {
  const { user: currentAdmin } = useAdminAuth();
  const [listings, setListings] = useState<ClassifiedListing[]>([]);
  const [search, setSearch] = useState('');
  const [statusTab, setStatusTab] = useState<string>('All');
  
  // Modal detail overlay
  const [selectedListing, setSelectedListing] = useState<ClassifiedListing | null>(null);

  // Rejection Dialog controls
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [notesType, setNotesType] = useState<'reject' | 'suspend'>('reject');

  const loadListings = () => {
    setListings(listingsService.getListings());
  };

  useEffect(() => {
    loadListings();
  }, []);

  const handleApprove = (id: string) => {
    if (!currentAdmin) return;
    listingsService.updateListingStatus(id, 'Live', 'Approved by administrator', currentAdmin);
    loadListings();
    if (selectedListing && selectedListing.id === id) {
      setSelectedListing(prev => prev ? { ...prev, status: 'Live' } : null);
    }
  };

  const handleOpenReject = (type: 'reject' | 'suspend') => {
    setNotesType(type);
    setRejectDialogOpen(true);
  };

  const handleConfirmRejection = (note: string) => {
    if (!currentAdmin || !selectedListing) return;
    setRejectDialogOpen(false);
    const targetStatus: ListingStatus = notesType === 'reject' ? 'Rejected' : 'Suspended';
    listingsService.updateListingStatus(selectedListing.id, targetStatus, note, currentAdmin);
    loadListings();
    setSelectedListing(null);
  };

  const handleToggleFeatured = (id: string) => {
    if (!currentAdmin) return;
    listingsService.toggleListingFeatured(id, currentAdmin);
    loadListings();
    if (selectedListing && selectedListing.id === id) {
      setSelectedListing(prev => prev ? { ...prev, featured: !prev.featured } : null);
    }
  };

  const filteredListings = listings.filter((list) => {
    const matchesSearch = 
      list.title.toLowerCase().includes(search.toLowerCase()) ||
      list.sellerName.toLowerCase().includes(search.toLowerCase()) ||
      list.id.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusTab === 'All' || list.status === statusTab;
    return matchesSearch && matchesStatus;
  });

  const tabs = [
    { label: 'All', value: 'All' },
    { label: 'Pending Review', value: 'Pending Review' },
    { label: 'Live Listings', value: 'Live' },
    { label: 'Reported Flags', value: 'Reported' },
    { label: 'Rejected', value: 'Rejected' },
    { label: 'Sold', value: 'Sold' },
  ];

  return (
    <div className="space-y-6 text-left animate-fade-in">
      <AdminPageHeader
        title="Classified Listings Moderation"
        description="Verify individual classified items uploaded by community members, inspect flagged listings, and delete duplicate content."
        breadcrumbs={[{ label: 'Marketplace' }, { label: 'Classified Listings' }]}
      />

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 overflow-x-auto pb-px scrollbar-none">
        {tabs.map((tab) => {
          const tabCount = listings.filter(
            l => tab.value === 'All' || l.status === tab.value
          ).length;

          return (
            <button
              key={tab.value}
              onClick={() => setStatusTab(tab.value)}
              className={`px-4.5 py-3 text-sm font-semibold whitespace-nowrap transition-all border-b-2 ${
                statusTab === tab.value
                  ? 'border-brand-500 text-brand-600 dark:text-brand-400 font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
              }`}
            >
              {tab.label}
              <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-semibold ${
                statusTab === tab.value
                  ? 'bg-brand-100 text-brand-700 dark:bg-brand-950 dark:text-brand-300'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800'
              }`}>
                {tabCount}
              </span>
            </button>
          );
        })}
      </div>

      {/* Toolbar */}
      <div className="bg-white dark:bg-slate-900 p-4.5 rounded-2xl border border-slate-200 dark:border-slate-800 card-shadow flex gap-4">
        <div className="relative flex-1">
          <Search size={16} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search listings by title, seller name, or ID..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-850 outline-none focus:border-brand-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-brand-500 transition-all"
          />
        </div>
      </div>

      {/* Table view */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl card-shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Listing ID</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Product Info</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Seller</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Condition</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Location</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Price</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
              {filteredListings.map((list) => (
                <tr key={list.id} className="hover:bg-slate-50/30 dark:hover:bg-slate-800/5">
                  <td className="px-6 py-4 text-sm font-semibold text-slate-400">{list.id}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img src={list.images[0]} alt={list.title} className="w-10 h-10 rounded-lg object-cover border border-slate-200 dark:border-slate-800 bg-slate-50" />
                      <div>
                        <span className="font-semibold text-slate-900 dark:text-slate-200 text-sm">{list.title}</span>
                        <p className="text-[11px] text-slate-400 mt-0.5">{list.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-350">{list.sellerName}</td>
                  <td className="px-6 py-4 text-xs font-semibold text-slate-550 dark:text-slate-400">{list.condition}</td>
                  <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400">{list.city} ({list.pincode})</td>
                  <td className="px-6 py-4 text-sm font-bold text-slate-900 dark:text-white">₹{list.price.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <AdminStatusBadge status={list.status} />
                  </td>
                  <td className="px-6 py-4 text-right space-x-1.5">
                    <button
                      onClick={() => setSelectedListing(list)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 bg-brand-50 hover:bg-brand-100 dark:text-brand-400 dark:bg-brand-950/40 px-3.5 py-1.5 rounded-xl transition-all"
                    >
                      Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Review overlay modal details */}
      {selectedListing && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setSelectedListing(null)} />
          <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-3xl shadow-2xl p-6.5 z-10 animate-fade-in flex flex-col gap-5 text-left max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-tight">{selectedListing.title}</h3>
                <p className="text-xs text-slate-450 mt-1">Uploaded by {selectedListing.sellerName} • Listing ID: {selectedListing.id}</p>
              </div>
              <button onClick={() => setSelectedListing(null)} className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <img 
                  src={selectedListing.images?.[0] || 'https://placehold.co/400x300/1e293b/ffffff?text=No+Image'} 
                  alt={selectedListing.title} 
                  className="w-full h-48 rounded-2xl object-cover border border-slate-200 dark:border-slate-800" 
                />
                {selectedListing.featured && (
                  <div className="inline-flex items-center gap-1 text-xs font-bold bg-amber-50 border border-amber-200 text-amber-600 dark:bg-amber-500/10 dark:text-amber-450 px-2 py-0.5 rounded-md mt-2">
                    <Star size={12} fill="currentColor" /> Boost Spotlight Active
                  </div>
                )}
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  <div>
                    <p>Category</p>
                    <p className="text-sm text-slate-850 dark:text-slate-200 mt-1">{selectedListing.category}</p>
                  </div>
                  <div>
                    <p>Condition</p>
                    <p className="text-sm text-slate-850 dark:text-slate-200 mt-1">{selectedListing.condition}</p>
                  </div>
                  <div>
                    <p>Price</p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">₹{selectedListing.price.toLocaleString()}</p>
                  </div>
                  <div>
                    <p>Location</p>
                    <p className="text-sm text-slate-850 dark:text-slate-200 mt-1">{selectedListing.city} ({selectedListing.pincode})</p>
                  </div>
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800 pt-4 text-xs">
                  <p className="font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Item Description</p>
                  <p className="text-sm text-slate-650 dark:text-slate-350 leading-relaxed bg-slate-50 dark:bg-slate-950 p-3 rounded-xl">{selectedListing.description}</p>
                </div>
              </div>
            </div>

            {selectedListing.moderationNote && (
              <div className="flex items-start gap-2.5 rounded-xl bg-amber-500/10 border border-amber-550/20 p-3.5 text-xs text-amber-600 dark:text-amber-400">
                <ShieldAlert size={16} className="shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Flags / Moderation Notes</p>
                  <p className="mt-0.5 leading-relaxed">{selectedListing.moderationNote}</p>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-4.5 bg-slate-50/50 dark:bg-slate-900/50 -mx-6.5 -mb-6.5 p-5.5 rounded-b-3xl">
              <button
                onClick={() => handleToggleFeatured(selectedListing.id)}
                className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                  selectedListing.featured
                    ? 'bg-amber-50 text-amber-700 border-amber-250 dark:bg-amber-500/15'
                    : 'bg-white text-slate-500 border-slate-200 dark:bg-slate-950 dark:border-slate-800'
                }`}
              >
                <Star size={14} fill={selectedListing.featured ? 'currentColor' : 'none'} />
                Featured
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleApprove(selectedListing.id)}
                  disabled={selectedListing.status === 'Live'}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50"
                >
                  Approve / Go Live
                </button>
                <button
                  onClick={() => handleOpenReject('reject')}
                  disabled={selectedListing.status === 'Rejected'}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50"
                >
                  Reject Item
                </button>
                <button
                  onClick={() => handleOpenReject('suspend')}
                  disabled={selectedListing.status === 'Suspended'}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-850 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition-all disabled:opacity-50"
                >
                  Suspend Item
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      <AdminConfirmDialog
        isOpen={rejectDialogOpen}
        title={notesType === 'reject' ? 'Reject Classified Listing' : 'Suspend Listing'}
        description={notesType === 'reject' ? 'Specify why this item violates guidelines (e.g. prohibited, duplicate, invalid price).' : 'Enter suspension reasoning.'}
        type={notesType === 'reject' ? 'reject' : 'confirm'}
        onConfirm={handleConfirmRejection}
        onClose={() => setRejectDialogOpen(false)}
      />
    </div>
  );
};
export default ListingList;
