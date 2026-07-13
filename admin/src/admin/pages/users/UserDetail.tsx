import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { usersService } from '../../services/users.service';
import type { UserProfile } from '../../data/users.mock';
import AdminPageHeader from '../../components/AdminPageHeader';
import { ArrowLeft, User, Phone, Mail, MapPin, Calendar, Clock, ShieldCheck } from 'lucide-react';

export const UserDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    if (id) {
      const data = usersService.getUserById(id);
      if (data) {
        setUser(data);
      } else {
        navigate('/admin/users');
      }
    }
  }, [id, navigate]);

  if (!user) {
    return <div className="text-center py-20">Loading profile details...</div>;
  }

  return (
    <div className="space-y-6 text-left animate-fade-in">
      <Link to="/admin/users" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors">
        <ArrowLeft size={16} /> Back to Users Directory
      </Link>

      <AdminPageHeader
        title={user.name}
        description={`Account profile card and moderation logs for user ${user.id}`}
        breadcrumbs={[
          { label: 'Marketplace', path: '/admin/users' },
          { label: 'Users', path: '/admin/users' },
          { label: user.name },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6.5 card-shadow space-y-6">
          <div className="flex flex-col items-center text-center space-y-3 pb-6 border-b border-slate-100 dark:border-slate-800">
            <div className="p-5 bg-brand-500/10 text-brand-600 rounded-full">
              <User size={48} />
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white flex items-center gap-1.5 justify-center">
                {user.name}
                {user.verified && <ShieldCheck size={18} className="text-emerald-500" />}
              </h3>
              <p className="text-xs text-slate-400 capitalize mt-0.5">{user.userType.replace('_', ' ')}</p>
            </div>
            <span className={`inline-flex px-3 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider ${
              user.status === 'active'
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-450'
                : 'bg-rose-50 text-rose-700 dark:bg-rose-500/10'
            }`}>
              {user.status}
            </span>
          </div>

          <div className="space-y-4 text-xs font-semibold text-slate-400">
            <div className="flex items-center gap-3">
              <Mail size={16} className="text-slate-400 shrink-0" />
              <div className="text-left">
                <p className="uppercase tracking-wider">Email Address</p>
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 mt-0.5">{user.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Phone size={16} className="text-slate-400 shrink-0" />
              <div className="text-left">
                <p className="uppercase tracking-wider">Mobile Number</p>
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 mt-0.5">{user.phone}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <MapPin size={16} className="text-slate-400 shrink-0" />
              <div className="text-left">
                <p className="uppercase tracking-wider">Location & Pincode</p>
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 mt-0.5">{user.city} ({user.pincode})</p>
              </div>
            </div>
          </div>
        </div>

        {/* Activity & stats */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 card-shadow space-y-4">
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Account Statistics</h3>
            <div className="grid grid-cols-3 gap-6 text-center">
              <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-850">
                <p className="text-2xl font-extrabold text-brand-600 dark:text-brand-400">{user.listingsCount}</p>
                <p className="text-xs text-slate-450 mt-1">Uploaded Listings</p>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-850">
                <p className="text-2xl font-extrabold text-brand-600 dark:text-brand-400">{user.storesCount}</p>
                <p className="text-xs text-slate-450 mt-1">Managed Stores</p>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-850">
                <p className="text-2xl font-extrabold text-brand-600 dark:text-brand-400">{user.reportsReceived}</p>
                <p className="text-xs text-slate-450 mt-1">Report Flags Received</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 card-shadow space-y-4">
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Access Timeline</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-sm text-slate-650 dark:text-slate-350">
                <Calendar size={16} className="text-slate-400 shrink-0" />
                <p>Joined platform on <span className="font-bold text-slate-800 dark:text-slate-200">{new Date(user.joinedDate).toLocaleDateString()}</span></p>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-655 dark:text-slate-355">
                <Clock size={16} className="text-slate-400 shrink-0" />
                <p>Last active in app <span className="font-bold text-slate-800 dark:text-slate-200">{new Date(user.lastActive).toLocaleString()}</span></p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default UserDetail;
