import React, { useState, useEffect } from 'react';
import { loadAdminData, saveAdminData } from '../../hooks/useAdminStorage';
import AdminPageHeader from '../../components/AdminPageHeader';
import { Save, CheckCircle } from 'lucide-react';

interface PlatformSettings {
  platformName: string;
  supportEmail: string;
  defaultCity: string;
  defaultPincode: string;
  listingExpiryDays: number;
  maxImagesPerListing: number;
  maxProductsPerStore: number;
  approvalRequiredStore: boolean;
  approvalRequiredListing: boolean;
  enableBoosts: boolean;
  enableAds: boolean;
  taxPercent: number;
}

const SETTINGS_KEY = 'lk_admin_settings';

const defaultSettings: PlatformSettings = {
  platformName: 'LocalKart',
  supportEmail: 'support@localkart.demo',
  defaultCity: 'Hyderabad',
  defaultPincode: '500072',
  listingExpiryDays: 45,
  maxImagesPerListing: 5,
  maxProductsPerStore: 100,
  approvalRequiredStore: true,
  approvalRequiredListing: true,
  enableBoosts: true,
  enableAds: true,
  taxPercent: 18,
};

export const SettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<PlatformSettings>(defaultSettings);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    setSettings(loadAdminData<PlatformSettings>(SETTINGS_KEY, defaultSettings));
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveAdminData(SETTINGS_KEY, settings);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 text-left animate-fade-in">
      <AdminPageHeader
        title="Marketplace Platform Settings"
        description="Verify global business parameters, enforce catalog upload constraints, and toggle display advertisements features."
        breadcrumbs={[{ label: 'Administration' }, { label: 'Settings' }]}
      />

      {success && (
        <div className="flex items-center gap-3 rounded-2xl bg-emerald-500/10 border border-emerald-550/20 p-4.5 text-sm text-emerald-600 dark:text-emerald-400">
          <CheckCircle size={18} />
          <p className="font-semibold">Settings Saved Successfully! Changes are now active globally.</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* General Settings */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6.5 card-shadow space-y-4">
          <h3 className="font-bold text-lg text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-850">
            General Branding
          </h3>
          
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Platform Name</label>
            <input
              type="text"
              value={settings.platformName}
              onChange={(e) => setSettings({ ...settings, platformName: e.target.value })}
              className="w-full rounded-xl border border-slate-205 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-slate-250 dark:focus:border-brand-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Support Operations Email</label>
            <input
              type="email"
              value={settings.supportEmail}
              onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
              className="w-full rounded-xl border border-slate-205 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-slate-250 dark:focus:border-brand-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Default City</label>
              <input
                type="text"
                value={settings.defaultCity}
                onChange={(e) => setSettings({ ...settings, defaultCity: e.target.value })}
                className="w-full rounded-xl border border-slate-205 bg-slate-50 px-4 py-2.5 text-sm outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Default Pincode</label>
              <input
                type="text"
                value={settings.defaultPincode}
                onChange={(e) => setSettings({ ...settings, defaultPincode: e.target.value })}
                className="w-full rounded-xl border border-slate-205 bg-slate-50 px-4 py-2.5 text-sm outline-none"
              />
            </div>
          </div>
        </div>

        {/* Marketplace Policies */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6.5 card-shadow space-y-4">
          <h3 className="font-bold text-lg text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-850">
            Moderation Policies
          </h3>

          <div className="space-y-2 pt-1.5">
            <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 dark:text-slate-350 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.approvalRequiredStore}
                onChange={(e) => setSettings({ ...settings, approvalRequiredStore: e.target.checked })}
                className="rounded border-slate-300 text-brand-600 focus:ring-brand-500 w-4 h-4"
              />
              Store Approval Required
            </label>

            <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 dark:text-slate-350 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.approvalRequiredListing}
                onChange={(e) => setSettings({ ...settings, approvalRequiredListing: e.target.checked })}
                className="rounded border-slate-300 text-brand-600 focus:ring-brand-500 w-4 h-4"
              />
              Classified Listing Approval Required
            </label>
          </div>

          <div className="space-y-4 border-t border-slate-100 dark:border-slate-850 pt-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Classified Listing Expiry Days</label>
              <input
                type="number"
                value={settings.listingExpiryDays}
                onChange={(e) => setSettings({ ...settings, listingExpiryDays: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-205 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-slate-250 dark:focus:border-brand-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Max Images/Ad</label>
                <input
                  type="number"
                  value={settings.maxImagesPerListing}
                  onChange={(e) => setSettings({ ...settings, maxImagesPerListing: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-205 bg-slate-50 px-4 py-2.5 text-sm outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Max Shop Items</label>
                <input
                  type="number"
                  value={settings.maxProductsPerStore}
                  onChange={(e) => setSettings({ ...settings, maxProductsPerStore: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-205 bg-slate-50 px-4 py-2.5 text-sm outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Commercial Campaigns Parameters */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6.5 card-shadow space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="font-bold text-lg text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-850">
              Commercial Promotions
            </h3>

            <div className="space-y-2 pt-1.5">
              <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 dark:text-slate-350 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.enableBoosts}
                  onChange={(e) => setSettings({ ...settings, enableBoosts: e.target.checked })}
                  className="rounded border-slate-300 text-brand-600 focus:ring-brand-500 w-4 h-4"
                />
                Enable Listing Boost Upgrades
              </label>

              <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 dark:text-slate-350 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.enableAds}
                  onChange={(e) => setSettings({ ...settings, enableAds: e.target.checked })}
                  className="rounded border-slate-300 text-brand-600 focus:ring-brand-500 w-4 h-4"
                />
                Enable Banner Advertisements
              </label>
            </div>

            <div className="space-y-1.5 border-t border-slate-100 dark:border-slate-850 pt-4">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">GST Tax Rate for Promotions (%)</label>
              <input
                type="number"
                value={settings.taxPercent}
                onChange={(e) => setSettings({ ...settings, taxPercent: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-205 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-slate-250"
              />
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 dark:border-slate-800 mt-6 flex justify-end">
            <button
              type="submit"
              className="flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-sm font-bold shadow-md shadow-brand-500/20 active:scale-[0.99] transition-all"
            >
              <Save size={16} /> Save Platform Settings
            </button>
          </div>
        </div>

      </form>
    </div>
  );
};
export default SettingsPage;
