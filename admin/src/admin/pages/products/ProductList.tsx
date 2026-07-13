import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { storesService } from '../../services/stores.service';
import { useAdminAuth } from '../../context/AdminAuthContext';
import type { StoreProduct } from '../../types/store.types';
import AdminPageHeader from '../../components/AdminPageHeader';
import { Search, X } from 'lucide-react';

interface FlattenedProduct extends StoreProduct {
  storeId: string;
  storeName: string;
  storeCategory: string;
}

export const ProductList: React.FC = () => {
  const { user: currentAdmin } = useAdminAuth();
  const [products, setProducts] = useState<FlattenedProduct[]>([]);
  const [search, setSearch] = useState('');
  const [statusTab, setStatusTab] = useState<string>('All');
  const [selectedProduct, setSelectedProduct] = useState<FlattenedProduct | null>(null);

  const loadProducts = () => {
    const stores = storesService.getStores();
    const flat = stores.flatMap((s) => 
      s.products.map((p) => ({
        ...p,
        storeId: s.id,
        storeName: s.name,
        storeCategory: s.category,
      }))
    );
    setProducts(flat);
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleUpdateStatus = (storeId: string, productId: string, nextStatus: 'Approved' | 'Rejected') => {
    if (!currentAdmin) return;
    try {
      storesService.updateProductStatus(storeId, productId, nextStatus, currentAdmin);
      loadProducts();
      if (selectedProduct && selectedProduct.id === productId) {
        setSelectedProduct(prev => prev ? { ...prev, status: nextStatus } : null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchesSearch = 
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.storeName.toLowerCase().includes(search.toLowerCase()) ||
      p.id.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusTab === 'All' || p.status === statusTab;
    return matchesSearch && matchesStatus;
  });

  const tabs = [
    { label: 'All Store Items', value: 'All' },
    { label: 'Pending Review', value: 'Pending' },
    { label: 'Approved Catalogs', value: 'Approved' },
    { label: 'Rejected Listings', value: 'Rejected' },
  ];

  return (
    <div className="space-y-6 text-left animate-fade-in">
      <AdminPageHeader
        title="Store Products Moderation"
        description="Verify individual products uploaded by brick-and-mortar local shops, enforce pricing policies, and manage inventory listings."
        breadcrumbs={[{ label: 'Marketplace' }, { label: 'Store Products' }]}
      />

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800">
        {tabs.map((tab) => {
          const tabCount = products.filter(
            p => tab.value === 'All' || p.status === tab.value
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

      {/* Toolbar */}
      <div className="bg-white dark:bg-slate-900 p-4.5 rounded-2xl border border-slate-200 dark:border-slate-800 card-shadow flex gap-4">
        <div className="relative flex-1">
          <Search size={16} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products by title, shop name, or ID..."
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
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Product ID</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Product details</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Store name</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Price</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Stock</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
              {filteredProducts.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/30 dark:hover:bg-slate-800/5">
                  <td className="px-6 py-4 text-sm font-semibold text-slate-400">{p.id}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img src={p.image} alt={p.title} className="w-10 h-10 rounded-lg object-cover border border-slate-200 dark:border-slate-800 bg-slate-50" />
                      <div>
                        <span className="font-semibold text-slate-900 dark:text-slate-200 text-sm">{p.title}</span>
                        <p className="text-[11px] text-slate-400 mt-0.5">{p.storeCategory}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-350 font-semibold">{p.storeName}</td>
                  <td className="px-6 py-4 text-sm font-bold text-slate-900 dark:text-white">₹{p.price.toLocaleString()}</td>
                  <td className="px-6 py-4 text-sm font-semibold text-slate-600 dark:text-slate-350">{p.stock} items</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${
                      p.status === 'Approved'
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10'
                        : p.status === 'Pending'
                        ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/10'
                        : 'bg-rose-50 text-rose-700 dark:bg-rose-500/10'
                    }`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-1.5 whitespace-nowrap">
                    <button
                      onClick={() => setSelectedProduct(p)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 bg-brand-50 hover:bg-brand-100 dark:text-brand-400 dark:bg-brand-950/40 px-3.5 py-1.5 rounded-xl transition-all"
                    >
                      View
                    </button>
                    {p.status === 'Pending' && (
                      <>
                        <button
                          onClick={() => handleUpdateStatus(p.storeId, p.id, 'Approved')}
                          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(p.storeId, p.id, 'Rejected')}
                          className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {p.status === 'Approved' && (
                      <button
                        onClick={() => handleUpdateStatus(p.storeId, p.id, 'Rejected')}
                        className="px-3.5 py-1.5 bg-rose-50 text-rose-650 hover:bg-rose-100 rounded-xl text-xs font-semibold border border-rose-200 transition-all dark:bg-rose-950/20"
                      >
                        Revoke Approval
                      </button>
                    )}
                    {p.status === 'Rejected' && (
                      <button
                        onClick={() => handleUpdateStatus(p.storeId, p.id, 'Approved')}
                        className="px-3.5 py-1.5 bg-emerald-50 text-emerald-650 hover:bg-emerald-100 rounded-xl text-xs font-semibold border border-emerald-200 transition-all dark:bg-emerald-500/15"
                      >
                        Approve Item
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product detail overlay modal */}
      {selectedProduct && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setSelectedProduct(null)} />
          <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-3xl shadow-2xl p-6.5 z-10 animate-fade-in flex flex-col gap-5 text-left max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-tight">{selectedProduct.title}</h3>
                <p className="text-xs text-slate-450 mt-1">Store: {selectedProduct.storeName} • Product ID: {selectedProduct.id}</p>
              </div>
              <button onClick={() => setSelectedProduct(null)} className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <img 
                  src={selectedProduct.image || 'https://placehold.co/150?text=No+Image'} 
                  alt={selectedProduct.title} 
                  className="w-full h-48 rounded-2xl object-cover border border-slate-200 dark:border-slate-800 bg-slate-50" 
                />
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  <div>
                    <p>Price</p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">₹{selectedProduct.price.toLocaleString()}</p>
                  </div>
                  <div>
                    <p>Available Stock</p>
                    <p className="text-sm text-slate-850 dark:text-slate-200 mt-1">{selectedProduct.stock} items</p>
                  </div>
                  <div>
                    <p>Store Category</p>
                    <p className="text-sm text-slate-850 dark:text-slate-200 mt-1">{selectedProduct.storeCategory}</p>
                  </div>
                  <div>
                    <p>Current Status</p>
                    <p className="mt-1">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        selectedProduct.status === 'Approved'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10'
                          : selectedProduct.status === 'Pending'
                          ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/10'
                          : 'bg-rose-50 text-rose-700 dark:bg-rose-500/10'
                      }`}>
                        {selectedProduct.status}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800 pt-4 text-xs">
                  <p className="font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Shop Information</p>
                  <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl space-y-1 text-sm text-slate-650 dark:text-slate-350">
                    <p><b>Name:</b> {selectedProduct.storeName}</p>
                    <p><b>Store ID:</b> {selectedProduct.storeId}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800 pt-4.5 bg-slate-50/50 dark:bg-slate-900/50 -mx-6.5 -mb-6.5 p-5.5 rounded-b-3xl">
              {selectedProduct.status === 'Pending' && (
                <>
                  <button
                    onClick={() => handleUpdateStatus(selectedProduct.storeId, selectedProduct.id, 'Approved')}
                    className="px-4.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
                  >
                    Approve Item
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(selectedProduct.storeId, selectedProduct.id, 'Rejected')}
                    className="px-4.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
                  >
                    Reject Item
                  </button>
                </>
              )}
              {selectedProduct.status === 'Approved' && (
                <button
                  onClick={() => handleUpdateStatus(selectedProduct.storeId, selectedProduct.id, 'Rejected')}
                  className="px-4.5 py-2 bg-rose-50 text-rose-650 hover:bg-rose-100 rounded-xl text-xs font-semibold border border-rose-200 transition-all dark:bg-rose-950/20"
                >
                  Revoke Approval
                </button>
              )}
              {selectedProduct.status === 'Rejected' && (
                <button
                  onClick={() => handleUpdateStatus(selectedProduct.storeId, selectedProduct.id, 'Approved')}
                  className="px-4.5 py-2 bg-emerald-50 text-emerald-650 hover:bg-emerald-100 rounded-xl text-xs font-semibold border border-emerald-200 transition-all dark:bg-emerald-500/15"
                >
                  Approve Item
                </button>
              )}
              <button
                onClick={() => setSelectedProduct(null)}
                className="px-4.5 py-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-850 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
export default ProductList;
