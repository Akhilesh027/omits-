import React, { useState, useEffect } from 'react';
import { locationsService } from '../../services/locations.service';
import { useAdminAuth } from '../../context/AdminAuthContext';
import type { CityMock, PincodeMock } from '../../data/locations.mock';
import AdminPageHeader from '../../components/AdminPageHeader';
import { Star } from 'lucide-react';

export const LocationList: React.FC = () => {
  const { user: currentAdmin } = useAdminAuth();
  const [cities, setCities] = useState<CityMock[]>([]);
  const [pincodes, setPincodes] = useState<PincodeMock[]>([]);
  const [activeSubTab, setActiveSubTab] = useState<'cities' | 'pincodes'>('cities');

  const loadData = () => {
    setCities(locationsService.getCities());
    setPincodes(locationsService.getPincodes());
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleCityActive = (cityName: string) => {
    if (!currentAdmin) return;
    try {
      locationsService.toggleCityActive(cityName, currentAdmin);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleCityFeatured = (cityName: string) => {
    if (!currentAdmin) return;
    try {
      locationsService.toggleCityFeatured(cityName, currentAdmin);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleTogglePincodeActive = (pin: string) => {
    if (!currentAdmin) return;
    try {
      locationsService.togglePincodeActive(pin, currentAdmin);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 text-left animate-fade-in">
      <AdminPageHeader
        title="Locations & Pincode configuration"
        description="Verify active cities serviced on the platform, manage pincodes registry, and evaluate advertisement demands level."
        breadcrumbs={[{ label: 'Administration' }, { label: 'Locations' }]}
      />

      {/* Selector Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setActiveSubTab('cities')}
          className={`px-6 py-3 text-sm font-semibold border-b-2 transition-all ${
            activeSubTab === 'cities'
              ? 'border-brand-500 text-brand-600 dark:text-brand-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
          }`}
        >
          Active Cities ({cities.length})
        </button>
        <button
          onClick={() => setActiveSubTab('pincodes')}
          className={`px-6 py-3 text-sm font-semibold border-b-2 transition-all ${
            activeSubTab === 'pincodes'
              ? 'border-brand-500 text-brand-600 dark:text-brand-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
          }`}
        >
          Serviced Pincodes ({pincodes.length})
        </button>
      </div>

      {activeSubTab === 'cities' ? (
        /* Cities Table */
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl card-shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">City Name</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">State</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Stores Count</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Listings Count</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Featured Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                {cities.map((city) => (
                  <tr key={city.name} className="hover:bg-slate-50/30 dark:hover:bg-slate-800/5">
                    <td className="px-6 py-4 font-semibold text-slate-900 dark:text-slate-250 text-sm">
                      {city.name}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">{city.state}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-slate-700 dark:text-slate-300">{city.storesCount} Stores</td>
                    <td className="px-6 py-4 text-sm font-semibold text-slate-700 dark:text-slate-300">{city.listingsCount} Listings</td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleToggleCityFeatured(city.name)}
                        className={`p-1.5 rounded-lg border transition-all ${
                          city.featured
                            ? 'bg-amber-50 text-amber-500 border-amber-200 dark:bg-amber-500/10'
                            : 'bg-slate-50 text-slate-400 border-slate-200 dark:bg-slate-850 dark:border-slate-800'
                        }`}
                      >
                        <Star size={15} fill={city.featured ? 'currentColor' : 'none'} />
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleToggleCityActive(city.name)}
                        className={`px-3 py-1 rounded-xl text-xs font-bold border transition-all ${
                          city.active
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400'
                            : 'bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-500/10 dark:text-rose-450'
                        }`}
                      >
                        {city.active ? 'Disable Active' : 'Enable Active'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Pincodes Table */
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl card-shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Pincode</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">City Name</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Stores Count</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Listings Count</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Ad Demand Level</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                {pincodes.map((pin) => (
                  <tr key={pin.pincode} className="hover:bg-slate-50/30 dark:hover:bg-slate-800/5">
                    <td className="px-6 py-4 font-mono font-bold text-brand-600 dark:text-brand-400 text-sm">
                      {pin.pincode}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-350">{pin.cityName} ({pin.state})</td>
                    <td className="px-6 py-4 text-sm font-semibold text-slate-600 dark:text-slate-300">{pin.storeCount} Stores</td>
                    <td className="px-6 py-4 text-sm font-semibold text-slate-600 dark:text-slate-300">{pin.listingCount} Listings</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wide uppercase ${
                        pin.adDemand === 'High'
                          ? 'bg-rose-50 text-rose-700 dark:bg-rose-500/10'
                          : pin.adDemand === 'Medium'
                          ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/10'
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {pin.adDemand} Demand
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleTogglePincodeActive(pin.pincode)}
                        className={`px-3 py-1 rounded-xl text-xs font-bold border transition-all ${
                          pin.active
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-500/10'
                            : 'bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-500/10'
                        }`}
                      >
                        {pin.active ? 'Disable' : 'Enable'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
export default LocationList;
