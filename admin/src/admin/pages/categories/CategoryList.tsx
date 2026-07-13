import React, { useState, useEffect } from 'react';
import { loadAdminData, saveAdminData } from '../../hooks/useAdminStorage';
import AdminPageHeader from '../../components/AdminPageHeader';
import { Plus, PlusCircle, X } from 'lucide-react';

interface Category {
  id: string;
  name: string;
  slug: string;
  type: 'Classified' | 'Store' | 'Product' | 'Service';
  parentCategory?: string;
  homepageVisibility: boolean;
  featured: boolean;
}

const CATEGORIES_KEY = 'lk_admin_categories';

const mockCategories: Category[] = [
  { id: 'CAT-01', name: 'Electronics', slug: 'electronics', type: 'Product', homepageVisibility: true, featured: true },
  { id: 'CAT-02', name: 'Groceries', slug: 'groceries', type: 'Store', homepageVisibility: true, featured: true },
  { id: 'CAT-03', name: 'Home & Kitchen', slug: 'home-kitchen', type: 'Product', homepageVisibility: true, featured: false },
  { id: 'CAT-04', name: 'Fashion', slug: 'fashion', type: 'Classified', homepageVisibility: true, featured: true },
  { id: 'CAT-05', name: 'Health & Pharmacy', slug: 'health-pharmacy', type: 'Store', homepageVisibility: false, featured: false },
  { id: 'CAT-06', name: 'Sports & Outdoors', slug: 'sports-outdoors', type: 'Product', homepageVisibility: true, featured: false },
];

export const CategoryList: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  
  // Form fields
  const [name, setName] = useState('');
  const [type, setType] = useState<'Classified' | 'Store' | 'Product' | 'Service'>('Product');
  const [homepageVisibility, setHomepageVisibility] = useState(true);
  const [featured, setFeatured] = useState(false);

  const loadData = () => {
    setCategories(loadAdminData<Category[]>(CATEGORIES_KEY, mockCategories));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newCat: Category = {
      id: `CAT-${String(categories.length + 1).padStart(2, '0')}`,
      name: name.trim(),
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      type,
      homepageVisibility,
      featured,
    };

    const updated = [...categories, newCat];
    saveAdminData(CATEGORIES_KEY, updated);
    setCategories(updated);
    
    // Reset Form
    setName('');
    setShowAddForm(false);
  };

  const handleToggleHomepage = (id: string) => {
    const updated = categories.map((c) => 
      c.id === id ? { ...c, homepageVisibility: !c.homepageVisibility } : c
    );
    saveAdminData(CATEGORIES_KEY, updated);
    setCategories(updated);
  };

  return (
    <div className="space-y-6 text-left animate-fade-in">
      <AdminPageHeader
        title="Marketplace Category Manager"
        description="Configure taxonomy groups, toggle featured placements on the homepage, and upload 3D category mock logos."
        breadcrumbs={[{ label: 'Marketplace' }, { label: 'Categories' }]}
        actions={
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-1.5 px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-sm font-semibold transition-all shadow-sm shadow-brand-500/20"
          >
            {showAddForm ? <X size={16} /> : <Plus size={16} />}
            {showAddForm ? 'Cancel' : 'Create Category'}
          </button>
        }
      />

      {/* Add Category Form Overlay/Inline */}
      {showAddForm && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6.5 card-shadow max-w-xl animate-fade-in">
          <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <PlusCircle size={20} className="text-brand-500" /> Create Marketplace Category
          </h3>
          <form onSubmit={handleAddCategory} className="space-y-4">
            <div className="space-y-1 text-left">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Category Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Health & Fitness"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-850 outline-none focus:border-brand-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-brand-500 transition-all"
              />
            </div>

            <div className="space-y-1 text-left">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Category Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as any)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-850 outline-none focus:border-brand-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
              >
                <option value="Product">Product Catalog Category</option>
                <option value="Store">Store Directory Category</option>
                <option value="Classified">Classified listing Category</option>
                <option value="Service">Home Services Category</option>
              </select>
            </div>

            <div className="flex gap-6 items-center pt-2">
              <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 dark:text-slate-350 cursor-pointer">
                <input
                  type="checkbox"
                  checked={homepageVisibility}
                  onChange={(e) => setHomepageVisibility(e.target.checked)}
                  className="rounded border-slate-300 text-brand-600 focus:ring-brand-500 w-4 h-4"
                />
                Show on Homepage
              </label>

              <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 dark:text-slate-350 cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="rounded border-slate-300 text-brand-600 focus:ring-brand-500 w-4 h-4"
                />
                Mark Featured
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                type="submit"
                className="px-4.5 py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-semibold shadow-sm transition-all"
              >
                Submit Category
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Categories grid */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl card-shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Category ID</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Category Name</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Slug</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Homepage visibility</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Featured</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
              {categories.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/30 dark:hover:bg-slate-800/5">
                  <td className="px-6 py-4 text-sm font-semibold text-slate-400">{c.id}</td>
                  <td className="px-6 py-4 font-semibold text-slate-850 dark:text-slate-200 text-sm">
                    {c.name}
                  </td>
                  <td className="px-6 py-4 text-xs font-mono text-slate-450">{c.slug}</td>
                  <td className="px-6 py-4 text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">{c.type}</td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleToggleHomepage(c.id)}
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-xl text-xs font-bold border transition-all ${
                        c.homepageVisibility
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400'
                          : 'bg-slate-50 text-slate-450 border-slate-200 dark:bg-slate-850 dark:text-slate-500'
                      }`}
                    >
                      {c.homepageVisibility ? 'Visible' : 'Hidden'}
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${
                      c.featured ? 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-450' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {c.featured ? 'Featured' : 'Standard'}
                    </span>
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
export default CategoryList;
