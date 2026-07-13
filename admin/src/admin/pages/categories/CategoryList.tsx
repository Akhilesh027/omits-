import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { categoryService } from '../../services/category.service.js';
import type { Category } from '../../services/category.service.js';
import AdminPageHeader from '../../components/AdminPageHeader';
import { Plus, PlusCircle, X } from 'lucide-react';

export const CategoryList: React.FC = () => {
  const queryClient = useQueryClient();
  const [showAddForm, setShowAddForm] = useState(false);
  
  // Form fields
  const [name, setName] = useState('');
  const [iconKey, setIconKey] = useState('');
  const [listingType, setListingType] = useState<Category["listingType"]>('classified');
  const [isActive, setIsActive] = useState(true);

  // Queries
  const { data: categories = [], isLoading, error } = useQuery<Category[]>({
    queryKey: ['admin-categories'],
    queryFn: categoryService.getCategories,
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: categoryService.createCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      setName('');
      setIconKey('');
      setListingType('classified');
      setIsActive(true);
      setShowAddForm(false);
    },
    onError: (err: any) => {
      alert(`Failed to create category: ${err.message || err}`);
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      categoryService.toggleCategoryStatus(id, active),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
    },
    onError: (err: any) => {
      alert(`Failed to update category status: ${err.message || err}`);
    },
  });

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const finalIconKey = iconKey.trim() || slug;

    createMutation.mutate({
      name: name.trim(),
      slug,
      iconKey: finalIconKey,
      listingType,
      displayOrder: 10,
      isActive,
      subcategories: [],
    });
  };

  const handleToggleHomepage = (id: string, currentStatus: boolean) => {
    toggleMutation.mutate({ id, active: !currentStatus });
  };

  return (
    <div className="space-y-6 text-left animate-fade-in">
      <AdminPageHeader
        title="Marketplace Category Manager"
        description="Configure taxonomy groups, toggle visibility on the platform, and define listing types."
        breadcrumbs={[{ label: 'Marketplace' }, { label: 'Categories' }]}
        actions={
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-1.5 px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-sm font-semibold transition-all shadow-sm shadow-brand-500/20 cursor-pointer"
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
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Icon Key (slug identifier)</label>
              <input
                type="text"
                value={iconKey}
                onChange={(e) => setIconKey(e.target.value)}
                placeholder="e.g. fashion (defaults to slug)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-850 outline-none focus:border-brand-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-brand-500 transition-all"
              />
            </div>

            <div className="space-y-1 text-left">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Listing Type</label>
              <select
                value={listingType}
                onChange={(e) => setListingType(e.target.value as any)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-850 outline-none focus:border-brand-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
              >
                <option value="classified">Classified Listing</option>
                <option value="service">Home Services Category</option>
                <option value="job">Job Placement Listing</option>
                <option value="property">Real Estate / Property Listing</option>
              </select>
            </div>

            <div className="flex gap-6 items-center pt-2">
              <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 dark:text-slate-350 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="rounded border-slate-300 text-brand-600 focus:ring-brand-500 w-4 h-4"
                />
                Active (Public Visibility)
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="px-4.5 py-2.5 bg-brand-600 hover:bg-brand-500 disabled:bg-slate-350 text-white rounded-xl text-xs font-semibold shadow-sm transition-all cursor-pointer"
              >
                {createMutation.isPending ? 'Submitting...' : 'Submit Category'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Categories grid */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl card-shadow overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-sm text-slate-550">Loading categories from MongoDB...</div>
        ) : error ? (
          <div className="p-12 text-center text-sm text-red-500">Failed to load categories: {(error as any).message || error}</div>
        ) : categories.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-550">No categories found in database.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-left">Category ID</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-left">Category Name</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-left">Slug</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-left">Type</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-left">Subcategories</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-left">Status</th>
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
                    <td className="px-6 py-4 text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">{c.listingType}</td>
                    <td className="px-6 py-4 text-xs text-slate-500">
                      {c.subcategories?.length || 0} subcategories
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleToggleHomepage(c.id, c.isActive)}
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          c.isActive
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400'
                            : 'bg-slate-50 text-slate-450 border-slate-200 dark:bg-slate-850 dark:text-slate-500'
                        }`}
                      >
                        {c.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
export default CategoryList;
