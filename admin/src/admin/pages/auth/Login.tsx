import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';
import type { AdminRole } from '../../types/admin.types';
import { ShieldAlert, Info, Sparkles } from 'lucide-react';

export const Login: React.FC = () => {
  const { login, user } = useAdminAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('superadmin@localkart.demo');
  const [password, setPassword] = useState('localkart123');
  const [selectedRole, setSelectedRole] = useState<AdminRole>('superadmin');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // If already logged in, redirect to dashboard
  React.useEffect(() => {
    if (user) {
      navigate('/admin/dashboard');
    }
  }, [user, navigate]);

  const handleDemoAccountSelect = (demoEmail: string, role: AdminRole) => {
    setEmail(demoEmail);
    setSelectedRole(role);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await login(email, password, selectedRole);
      navigate('/admin/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const demoAccounts: { email: string; label: string; role: AdminRole }[] = [
    { email: 'superadmin@localkart.demo', label: 'Super Admin', role: 'superadmin' },
    { email: 'platform@localkart.demo', label: 'Platform Admin', role: 'platform' },
    { email: 'storemanager@localkart.demo', label: 'Store Approval Manager', role: 'store_manager' },
    { email: 'moderator@localkart.demo', label: 'Listing Moderator', role: 'moderator' },
    { email: 'support@localkart.demo', label: 'Support Executive', role: 'support' },
  ];

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900 px-4 py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Visual background decorations */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-brand-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-indigo-600/10 blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md space-y-8 z-10">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 text-white font-bold text-2xl shadow-xl shadow-brand-500/35">
            LK
          </div>
          <h2 className="mt-6 text-3xl font-extrabold tracking-tight text-white !my-0 !font-sans">
            LocalKart Admin Portal
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Marketplace Moderation & Management System
          </p>
        </div>

        <div className="bg-slate-800 border border-slate-700/60 rounded-3xl p-8 shadow-2xl space-y-6">
          {error && (
            <div className="flex items-start gap-3 rounded-xl bg-rose-500/10 border border-rose-500/30 p-4 text-sm text-rose-400 animate-fade-in text-left">
              <ShieldAlert size={18} className="shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Authentication Error</p>
                <p className="text-xs text-rose-450 mt-0.5">{error}</p>
              </div>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="space-y-1.5 text-left">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Admin Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-750 bg-slate-900/60 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none focus:border-brand-500 focus:bg-slate-900 transition-all"
                placeholder="admin@localkart.com"
              />
            </div>

            <div className="space-y-1.5 text-left">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Access Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-750 bg-slate-900/60 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none focus:border-brand-500 focus:bg-slate-900 transition-all"
                placeholder="••••••••••••"
              />
            </div>

            {/* Quick Demo Accounts Selection */}
            <div className="space-y-2 text-left">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles size={12} className="text-brand-400" />
                Select Role Preset (Demo Mode)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {demoAccounts.map((account) => (
                  <button
                    key={account.role}
                    type="button"
                    onClick={() => handleDemoAccountSelect(account.email, account.role)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                      selectedRole === account.role
                        ? 'bg-brand-600 border-brand-500 text-white shadow-md shadow-brand-600/15'
                        : 'bg-slate-900/40 border-slate-750 text-slate-450 hover:bg-slate-700/30 hover:text-slate-200'
                    }`}
                  >
                    {account.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="relative w-full rounded-xl bg-brand-600 px-4 py-3.5 text-sm font-bold text-white shadow-lg hover:bg-brand-500 active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 focus:ring-offset-slate-900 transition-all disabled:opacity-50 disabled:pointer-events-none mt-2"
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="h-4.5 w-4.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Authenticating...</span>
                </div>
              ) : (
                'Sign In to Dashboard'
              )}
            </button>
          </form>

          <div className="flex items-start gap-2.5 rounded-xl bg-slate-900/40 border border-slate-800 p-3.5 text-left text-xs text-slate-400">
            <Info size={16} className="text-blue-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-300">Mock Mode Active</p>
              <p className="mt-0.5 text-slate-500">Shared password for all accounts is <code className="text-slate-350 bg-slate-800 px-1 py-0.5 rounded">localkart123</code>. In-browser database is persisted in LocalStorage.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Login;
