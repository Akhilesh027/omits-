import React, { useState, useEffect } from 'react';
import { revenueService } from '../../services/revenue.service';
import { useAdminAuth } from '../../context/AdminAuthContext';
import type { AdvertisementCampaign, AdStatus } from '../../types/revenue.types';
import AdminPageHeader from '../../components/AdminPageHeader';
import { Search, RefreshCw, X } from 'lucide-react';

export const AdList: React.FC = () => {
  const { user: currentAdmin } = useAdminAuth();
  const [ads, setAds] = useState<AdvertisementCampaign[]>([]);
  const [search, setSearch] = useState('');
  const [statusTab, setStatusTab] = useState<string>('All');
  
  // Selected ad review details
  const [selectedAd, setSelectedAd] = useState<AdvertisementCampaign | null>(null);

  const loadAds = () => {
    setAds(revenueService.getAdvertisements());
  };

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    loadAds();
  };

  const handleUpdateStatus = (id: string, status: AdStatus) => {
    if (!currentAdmin) return;
    const notes = prompt(`Enter moderation notes for status update to ${status}:`);
    if (notes === null) return;
    try {
      revenueService.updateAdStatus(id, status, notes, currentAdmin);
      loadAds();
      if (selectedAd && selectedAd.id === id) {
        setSelectedAd(prev => prev ? { ...prev, status } : null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredAds = ads.filter((ad) => {
    const matchesSearch = 
      ad.campaignName.toLowerCase().includes(search.toLowerCase()) ||
      ad.advertiserName.toLowerCase().includes(search.toLowerCase()) ||
      ad.id.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusTab === 'All' || ad.status === statusTab;
    return matchesSearch && matchesStatus;
  });

  const tabs = [
    { label: 'All Ad Campaigns', value: 'All' },
    { label: 'Pending Review', value: 'Pending Review' },
    { label: 'Active Ads', value: 'Active' },
    { label: 'Rejected / Expired', value: 'Rejected' },
  ];

  return (
    <div className="space-y-6 text-left animate-fade-in">
      <AdminPageHeader
        title="Sponsored Advertisements Manager"
        description="Review advertiser display creative banners, verify pincode placement targeting, and approve campaigns."
        breadcrumbs={[{ label: 'Revenue' }, { label: 'Advertisements' }]}
        actions={
          <button
            onClick={loadData}
            className="flex items-center gap-1.5 px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all text-slate-700 dark:text-slate-350"
          >
            <RefreshCw size={14} /> Refresh Ads
          </button>
        }
      />

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800">
        {tabs.map((tab) => {
          const tabCount = ads.filter(
            a => tab.value === 'All' || a.status === tab.value
          ).length;

          return (
            <button
              key={tab.value}
              onClick={() => setStatusTab(tab.value)}
              className={`px-5 py-3 text-sm font-semibold whitespace-nowrap transition-all border-b-2 ${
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

      {/* Search Toolbar */}
      <div className="bg-white dark:bg-slate-900 p-4.5 rounded-2xl border border-slate-200 dark:border-slate-800 card-shadow flex gap-4">
        <div className="relative flex-1">
          <Search size={16} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search campaigns by name or advertiser..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-850 outline-none focus:border-brand-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-brand-500 transition-all"
          />
        </div>
      </div>

      {/* Grid List */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl card-shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Ad ID</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Campaign Details</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Advertiser</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Target Pincode</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Budget</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Impressions / Clicks</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
              {filteredAds.map((ad) => (
                <tr key={ad.id} className="hover:bg-slate-50/30 dark:hover:bg-slate-800/5">
                  <td className="px-6 py-4 text-sm font-semibold text-slate-400">{ad.id}</td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-semibold text-slate-850 dark:text-slate-200 text-sm">{ad.campaignName}</p>
                      <span className="text-[10px] text-brand-600 dark:text-brand-405 font-medium truncate max-w-xs inline-block">{ad.destinationLink}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-350 font-semibold">{ad.advertiserName}</td>
                  <td className="px-6 py-4 text-xs font-semibold text-slate-550 dark:text-slate-400">{ad.adType}</td>
                  <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400">{ad.targetCity} ({ad.targetPincode})</td>
                  <td className="px-6 py-4 text-sm font-bold text-slate-900 dark:text-white">₹{ad.budget.toLocaleString()}</td>
                  <td className="px-6 py-4 text-xs text-slate-550 dark:text-slate-400 font-semibold">
                    {ad.impressions.toLocaleString()} imp / {ad.clicks.toLocaleString()} clicks
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${
                      ad.status === 'Active'
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10'
                        : ad.status === 'Pending Review'
                        ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/10'
                        : 'bg-rose-50 text-rose-700 dark:bg-rose-500/10'
                    }`}>
                      {ad.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => setSelectedAd(ad)}
                      className="px-3.5 py-1.5 bg-brand-50 hover:bg-brand-100 text-brand-600 dark:bg-brand-950/40 dark:text-brand-400 rounded-xl text-xs font-bold transition-all shadow-sm"
                    >
                      Review Creative
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Creative details modal */}
      {selectedAd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setSelectedAd(null)} />
          <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-3xl shadow-2xl p-6.5 z-10 animate-fade-in flex flex-col gap-5 text-left max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-tight">{selectedAd.campaignName}</h3>
                <p className="text-xs text-slate-450 mt-1">Advertiser: {selectedAd.advertiserName} • Ad ID: {selectedAd.id}</p>
              </div>
              <button onClick={() => setSelectedAd(null)} className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Desktop Banner Banner Creative (1200x400)</p>
                <img src={selectedAd.desktopCreative} alt="Desktop creative" className="w-full h-32 rounded-xl object-cover border border-slate-200 dark:border-slate-800" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Mobile Creative Creative (600x400)</p>
                <img src={selectedAd.mobileCreative} alt="Mobile creative" className="w-48 h-32 rounded-xl object-cover border border-slate-200 dark:border-slate-800" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-slate-400 uppercase tracking-wider pt-2 border-t border-slate-100 dark:border-slate-800">
              <div>
                <p>Destination Link</p>
                <a href={selectedAd.destinationLink} target="_blank" rel="noreferrer" className="text-brand-600 hover:underline mt-1 block font-mono">{selectedAd.destinationLink}</a>
              </div>
              <div>
                <p>Geographical Targeting</p>
                <p className="text-sm text-slate-850 dark:text-slate-200 mt-1">{selectedAd.targetCity} (Pincode: {selectedAd.targetPincode})</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800 pt-4">
              {selectedAd.status === 'Pending Review' ? (
                <>
                  <button
                    onClick={() => handleUpdateStatus(selectedAd.id, 'Active')}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all"
                  >
                    Approve Campaign
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(selectedAd.id, 'Rejected')}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-all"
                  >
                    Reject Creative
                  </button>
                </>
              ) : (
                <span className="text-xs text-slate-400 italic">Campaign Status: {selectedAd.status}</span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default AdList;
