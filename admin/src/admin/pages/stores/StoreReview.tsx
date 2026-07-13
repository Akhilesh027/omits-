import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { storesService } from '../../services/stores.service';
import { useAdminAuth } from '../../context/AdminAuthContext';
import type { StoreDetails, StoreStatus } from '../../types/store.types';
import AdminPageHeader from '../../components/AdminPageHeader';
import AdminStatusBadge from '../../components/AdminStatusBadge';
import AdminConfirmDialog from '../../components/AdminConfirmDialog';
import { 
  ArrowLeft, 
  Building, 
  MapPin, 
  Palette, 
  ShoppingBag, 
  FileText, 
  Check, 
  X, 
  AlertTriangle,
  Info,
  ShieldCheck,
  Star,
  ExternalLink
} from 'lucide-react';

export const StoreReview: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAdminAuth();
  const navigate = useNavigate();

  const [store, setStore] = useState<StoreDetails | null>(null);
  const [activeTab, setActiveTab] = useState<'business' | 'location' | 'appearance' | 'products' | 'docs'>('business');
  
  // Dialog controls
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState<'approve' | 'reject' | 'changes'>('approve');
  const [dialogTitle, setDialogTitle] = useState('');
  const [dialogDescription, setDialogDescription] = useState('');

  const loadStore = () => {
    if (id) {
      const data = storesService.getStoreById(id);
      if (data) {
        setStore(data);
      } else {
        navigate('/admin/stores');
      }
    }
  };

  useEffect(() => {
    loadStore();
  }, [id]);

  if (!store) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-slate-500">Loading store details...</p>
      </div>
    );
  }

  const handleOpenDialog = (type: 'approve' | 'reject' | 'changes') => {
    setDialogType(type);
    setDialogOpen(true);

    if (type === 'approve') {
      setDialogTitle('Approve Store Application');
      setDialogDescription(`Are you sure you want to approve "${store.name}"? This will mark the store as Approved and activate its public profile on the marketplace.`);
    } else if (type === 'reject') {
      setDialogTitle('Reject Store Application');
      setDialogDescription(`Provide the rejection reason for "${store.name}". The seller will receive a notification to fix issues.`);
    } else if (type === 'changes') {
      setDialogTitle('Request Document Changes');
      setDialogDescription(`Specify what edits or document re-submissions are required for "${store.name}". The status will change to Changes Requested.`);
    }
  };

  const handleConfirmAction = (notes: string) => {
    if (!user) return;
    setDialogOpen(false);

    let nextStatus: StoreStatus = 'Submitted';
    if (dialogType === 'approve') nextStatus = 'Approved';
    if (dialogType === 'reject') nextStatus = 'Rejected';
    if (dialogType === 'changes') nextStatus = 'Changes Requested';

    try {
      storesService.updateStoreStatus(store.id, nextStatus, notes, user);
      loadStore();
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleVerification = () => {
    if (!user) return;
    storesService.toggleStoreVerification(store.id, user);
    loadStore();
  };

  const handleToggleFeatured = () => {
    if (!user) return;
    storesService.toggleStoreFeatured(store.id, user);
    loadStore();
  };

  const tabs = [
    { id: 'business', label: 'Business Profile', icon: Building },
    { id: 'location', label: 'Location & Service Area', icon: MapPin },
    { id: 'appearance', label: 'Storefront Styling', icon: Palette },
    { id: 'products', label: 'Submitted Products', icon: ShoppingBag },
    { id: 'docs', label: 'KYC & Documents', icon: FileText },
  ] as const;

  return (
    <div className="space-y-6 text-left animate-fade-in">
      <Link to="/admin/stores" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors">
        <ArrowLeft size={16} /> Back to Directory
      </Link>

      <AdminPageHeader
        title={store.name}
        description={`Review owner details, location documents, and storefront items for approval.`}
        breadcrumbs={[
          { label: 'Marketplace', path: '/admin/stores' },
          { label: 'Stores', path: '/admin/stores' },
          { label: store.name },
        ]}
      />

      {/* Control Banner & Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Details and Badges */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 card-shadow flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4.5">
            <img src={store.logo} alt={store.name} className="w-16 h-16 rounded-2xl object-cover border border-slate-200 dark:border-slate-800 bg-slate-50" />
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white leading-none !m-0 !font-sans">{store.name}</h2>
              <p className="text-sm text-slate-450">{store.category} • ID: {store.id}</p>
              <div className="flex flex-wrap gap-2 mt-1.5">
                <AdminStatusBadge status={store.status} />
                {store.verified && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-450">
                    <ShieldCheck size={12} /> Verified Seller
                  </span>
                )}
                {store.featured && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-450">
                    <Star size={12} fill="currentColor" /> Featured Shop
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="flex gap-6 border-t md:border-t-0 md:border-l border-slate-150 dark:border-slate-800 pt-4 md:pt-0 md:pl-8">
            <div className="text-center md:text-left">
              <p className="text-xs text-slate-400 uppercase font-semibold tracking-wider">Submitted On</p>
              <p className="text-sm font-bold text-slate-700 dark:text-slate-300 mt-1">
                {new Date(store.submittedAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
              </p>
            </div>
            <div className="text-center md:text-left">
              <p className="text-xs text-slate-400 uppercase font-semibold tracking-wider">Products Count</p>
              <p className="text-sm font-bold text-slate-700 dark:text-slate-300 mt-1">{store.products.length} Products</p>
            </div>
          </div>
        </div>

        {/* Moderation Actions Box */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 card-shadow flex flex-col justify-center gap-3">
          <p className="text-xs font-semibold uppercase text-slate-400 dark:text-slate-500 tracking-wider">Moderation Controls</p>
          <div className="flex gap-2">
            <button
              onClick={() => handleOpenDialog('approve')}
              disabled={store.status === 'Approved'}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl disabled:opacity-50 disabled:pointer-events-none transition-all shadow-sm shadow-emerald-650/15"
            >
              <Check size={14} /> Approve Store
            </button>
            <button
              onClick={() => handleOpenDialog('reject')}
              disabled={store.status === 'Rejected'}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl disabled:opacity-50 disabled:pointer-events-none transition-all shadow-sm shadow-rose-650/15"
            >
              <X size={14} /> Reject Store
            </button>
          </div>
          <button
            onClick={() => handleOpenDialog('changes')}
            disabled={store.status === 'Changes Requested'}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-350 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 rounded-xl disabled:opacity-50 disabled:pointer-events-none transition-all"
          >
            <AlertTriangle size={14} /> Request Document Edits
          </button>
        </div>
      </div>

      {/* Detail Sections Tabs layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Navigation Sidebar Panel */}
        <div className="lg:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-3.5 card-shadow flex flex-col gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3.5 px-4.5 py-3 rounded-2xl text-sm font-semibold transition-all text-left ${
                  activeTab === tab.id
                    ? 'bg-brand-50 text-brand-600 dark:bg-brand-950/40 dark:text-brand-400 font-bold border-l-4 border-brand-500'
                    : 'text-slate-550 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850/60 hover:text-slate-750 dark:hover:text-slate-200'
                }`}
              >
                <Icon size={18} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Dynamic Detail Content Panel */}
        <div className="lg:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6.5 card-shadow min-h-120">
          
          {/* Business Profile Tab content */}
          {activeTab === 'business' && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Business Profile Info</h3>
                <button onClick={handleToggleFeatured} className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-500 hover:underline">
                  <Star size={14} fill={store.featured ? 'currentColor' : 'none'} />
                  {store.featured ? 'Remove Featured Status' : 'Feature Store'}
                </button>
              </div>

              {store.verificationNotes && (
                <div className="flex items-start gap-3 rounded-2xl bg-amber-500/10 border border-amber-550/20 p-4 text-sm text-amber-600 dark:text-amber-400">
                  <Info size={18} className="shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Last Moderation Notes / Actions Details</p>
                    <p className="text-xs mt-0.5 leading-relaxed">{store.verificationNotes}</p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Registered Shop Name</p>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1">{store.name}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Primary Category</p>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1">{store.category}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Business Type / Registration</p>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1">{store.businessType}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Owner Name</p>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1">{store.ownerName}</p>
                </div>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-6 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Seller Contact Details</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Mobile Number</p>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1">{store.phone}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">WhatsApp Number</p>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1">{store.whatsapp}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Email Address</p>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1">{store.email}</p>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-6">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Shop Description / About Section</p>
                <p className="text-sm font-medium text-slate-650 dark:text-slate-350 mt-2 leading-relaxed bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl">
                  {store.description}
                </p>
              </div>
            </div>
          )}

          {/* Location details content */}
          {activeTab === 'location' && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Shop Location & Service Coverage</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Physical Shop Address</p>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1.5 leading-relaxed">
                    {store.address}
                  </p>
                </div>
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">City</p>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1">{store.city}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Primary Shop Pincode</p>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1">{store.primaryPincode}</p>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-6 space-y-3">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">Enabled Local Service Pincodes</h4>
                  <p className="text-xs text-slate-450 mt-0.5">The pincodes where this store offers home deliveries and services.</p>
                </div>
                <div className="flex flex-wrap gap-2 pt-1.5">
                  {store.servicePincodes.map((pin) => (
                    <span 
                      key={pin} 
                      className="inline-flex items-center px-3.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 text-slate-700 dark:text-slate-300"
                    >
                      {pin} {pin === store.primaryPincode && ' (Primary)'}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Store Appearance details content */}
          {activeTab === 'appearance' && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Storefront Layout & Branding Appearance</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Store Logo (1:1 Ratio)</p>
                  <img src={store.logo} alt="Store Logo" className="w-32 h-32 rounded-3xl object-cover border border-slate-200 dark:border-slate-800" />
                </div>
                <div className="md:col-span-2">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Store Cover Banner Image</p>
                  <img src={store.coverImage} alt="Cover Banner" className="w-full h-32 rounded-3xl object-cover border border-slate-200 dark:border-slate-800" />
                </div>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-6">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Custom Theme Parameters</h4>
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-8 h-8 rounded-full border border-slate-300 shadow-inner" 
                      style={{ backgroundColor: store.templateColor }} 
                    />
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-350">
                      Primary Brand Color ({store.templateColor})
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Submitted Products details content */}
          {activeTab === 'products' && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Submitted Product Catalog Items</h3>
              </div>

              {store.products.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-sm">
                  No products submitted by this shop yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {store.products.map((prod) => (
                    <div key={prod.id} className="flex gap-4 p-4 border border-slate-150 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 rounded-2xl items-center text-left">
                      <img src={prod.image} alt={prod.title} className="w-16 h-16 rounded-xl object-cover border border-slate-200 dark:border-slate-800 bg-white" />
                      <div className="flex-1 space-y-1">
                        <p className="font-semibold text-sm text-slate-800 dark:text-slate-250 leading-tight">{prod.title}</p>
                        <p className="text-xs font-bold text-slate-900 dark:text-white">₹{prod.price.toLocaleString()}</p>
                        <p className="text-[11px] text-slate-450">Stock Quantity: {prod.stock} items</p>
                      </div>
                      <div className="flex flex-col items-end gap-1.5">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          prod.status === 'Approved' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700'
                        }`}>
                          {prod.status}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">ID: {prod.id}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* KYC Documents Tab details content */}
          {activeTab === 'docs' && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Owner identity and Business registrations</h3>
                <button onClick={handleToggleVerification} className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline">
                  <ShieldCheck size={14} />
                  {store.verified ? 'Remove Verification' : 'Verify Seller KYC'}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
                
                {/* Aadhaar card owner ID */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-350">1. Owner ID Document (Aadhaar/PAN)</h4>
                    <a href={store.verificationDocs.ownerIdDoc} target="_blank" rel="noreferrer" className="text-xs text-brand-500 hover:underline flex items-center gap-1 font-semibold">
                      Open <ExternalLink size={12} />
                    </a>
                  </div>
                  <img src={store.verificationDocs.ownerIdDoc} alt="Owner Identity" className="w-full h-44 rounded-2xl object-cover border border-slate-200 dark:border-slate-800 shadow-sm" />
                </div>

                {/* Business Registration Certificate */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-350">2. Business Proof Certificate</h4>
                    <a href={store.verificationDocs.businessProof} target="_blank" rel="noreferrer" className="text-xs text-brand-500 hover:underline flex items-center gap-1 font-semibold">
                      Open <ExternalLink size={12} />
                    </a>
                  </div>
                  <img src={store.verificationDocs.businessProof} alt="Business Certificate" className="w-full h-44 rounded-2xl object-cover border border-slate-200 dark:border-slate-800 shadow-sm" />
                </div>

                {/* Electricity / Water Bill address proof */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-350">3. Shop Address Proof</h4>
                    <a href={store.verificationDocs.addressProof} target="_blank" rel="noreferrer" className="text-xs text-brand-500 hover:underline flex items-center gap-1 font-semibold">
                      Open <ExternalLink size={12} />
                    </a>
                  </div>
                  <img src={store.verificationDocs.addressProof} alt="Address Certificate" className="w-full h-44 rounded-2xl object-cover border border-slate-200 dark:border-slate-800 shadow-sm" />
                </div>

                {/* Shop storefront photograph */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-350">4. Storefront Photograph</h4>
                    <a href={store.verificationDocs.storefrontPhoto} target="_blank" rel="noreferrer" className="text-xs text-brand-500 hover:underline flex items-center gap-1 font-semibold">
                      Open <ExternalLink size={12} />
                    </a>
                  </div>
                  <img src={store.verificationDocs.storefrontPhoto} alt="Storefront View" className="w-full h-44 rounded-2xl object-cover border border-slate-200 dark:border-slate-800 shadow-sm" />
                </div>

              </div>

              {store.verificationDocs.gstNumber && (
                <div className="border-t border-slate-100 dark:border-slate-800 pt-6">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Provided Business GSTIN Number</p>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-1 font-mono uppercase bg-slate-50 dark:bg-slate-950 py-2.5 px-4 rounded-xl inline-block tracking-wider">
                    {store.verificationDocs.gstNumber}
                  </p>
                </div>
              )}

            </div>
          )}

        </div>
      </div>

      {/* Confirmation Actions Dialogs */}
      <AdminConfirmDialog
        isOpen={dialogOpen}
        title={dialogTitle}
        description={dialogDescription}
        type={dialogType}
        onConfirm={handleConfirmAction}
        onClose={() => setDialogOpen(false)}
      />
    </div>
  );
};
export default StoreReview;
