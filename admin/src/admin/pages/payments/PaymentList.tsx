import React, { useState, useEffect } from 'react';
import { revenueService } from '../../services/revenue.service';
import { useAdminAuth } from '../../context/AdminAuthContext';
import type { PromotionPayment, BoostPlan } from '../../types/revenue.types';
import AdminPageHeader from '../../components/AdminPageHeader';
import { RefreshCw, Undo } from 'lucide-react';

export const PaymentList: React.FC = () => {
  const { user: currentAdmin } = useAdminAuth();
  const [payments, setPayments] = useState<PromotionPayment[]>([]);
  const [plans, setPlans] = useState<BoostPlan[]>([]);
  const [activeTab, setActiveTab] = useState<'payments' | 'plans'>('payments');

  const loadData = () => {
    setPayments(revenueService.getPayments());
    setPlans(revenueService.getBoostPlans());
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRefund = (txnId: string) => {
    if (!currentAdmin) return;
    const reason = prompt('Enter refund processing reason:');
    if (reason === null) return; // cancelled
    try {
      revenueService.refundPayment(txnId, reason, currentAdmin);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Refund failed');
    }
  };

  return (
    <div className="space-y-6 text-left animate-fade-in">
      <AdminPageHeader
        title="Revenue & Promotion Ledger"
        description="Verify payments made to LocalKart for premium classified boosts and advertising placements. Zero-commission marketplace ledger."
        breadcrumbs={[{ label: 'Revenue' }, { label: 'Payments' }]}
        actions={
          <button
            onClick={loadData}
            className="flex items-center gap-1.5 px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all text-slate-700 dark:text-slate-350"
          >
            <RefreshCw size={14} /> Refresh Ledger
          </button>
        }
      />

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setActiveTab('payments')}
          className={`px-6 py-3 text-sm font-semibold border-b-2 transition-all ${
            activeTab === 'payments'
              ? 'border-brand-500 text-brand-600 dark:text-brand-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
          }`}
        >
          Payments Transactions Ledger ({payments.length})
        </button>
        <button
          onClick={() => setActiveTab('plans')}
          className={`px-6 py-3 text-sm font-semibold border-b-2 transition-all ${
            activeTab === 'plans'
              ? 'border-brand-500 text-brand-600 dark:text-brand-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
          }`}
        >
          Listing Boost Pricing Plans ({plans.length})
        </button>
      </div>

      {activeTab === 'payments' ? (
        /* Payments Table */
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl card-shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Transaction ID</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Invoice Number</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Payer Merchant</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Payment Method</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Total (incl. tax)</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/30 dark:hover:bg-slate-800/5">
                    <td className="px-6 py-4 font-mono font-semibold text-slate-500 text-xs">{p.id}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-slate-800 dark:text-slate-350">{p.invoiceNumber}</td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-semibold text-slate-850 dark:text-slate-200 text-sm">{p.payerName}</p>
                        <p className="text-[10px] text-slate-450 mt-0.5">{p.payerEmail}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold text-slate-600 dark:text-slate-400">{p.promotionType}</td>
                    <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400">{p.paymentMethod}</td>
                    <td className="px-6 py-4 text-sm font-bold text-slate-900 dark:text-white">₹{p.total.toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${
                        p.status === 'Successful'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10'
                          : p.status === 'Refunded'
                          ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/10'
                          : 'bg-rose-50 text-rose-700 dark:bg-rose-500/10'
                      }`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {p.status === 'Successful' ? (
                        <button
                          onClick={() => handleRefund(p.id)}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 hover:text-rose-750 bg-rose-50 hover:bg-rose-100 border border-rose-200 dark:bg-rose-950/20 dark:border-rose-900/50 px-3 py-1.5 rounded-xl transition-all"
                        >
                          <Undo size={12} />
                          Issue Refund
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400 italic">No Actions</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Boost Plans Table */
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl card-shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Plan ID</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Plan Name</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Duration</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Price (excl. GST)</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Target Category</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                {plans.map((plan) => (
                  <tr key={plan.id} className="hover:bg-slate-50/30 dark:hover:bg-slate-800/5">
                    <td className="px-6 py-4 text-sm font-semibold text-slate-400">{plan.id}</td>
                    <td className="px-6 py-4 font-semibold text-slate-900 dark:text-slate-250 text-sm">
                      {plan.name}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-605 dark:text-slate-350">{plan.durationDays} Days</td>
                    <td className="px-6 py-4 text-sm font-bold text-slate-900 dark:text-white">₹{plan.price.toLocaleString()}</td>
                    <td className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{plan.targetCategory}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${
                        plan.active ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {plan.active ? 'Active' : 'Disabled'}
                      </span>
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
export default PaymentList;
