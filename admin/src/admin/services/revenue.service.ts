import type { BoostPlan, BoostCampaign, AdvertisementCampaign, PromotionPayment, AdStatus } from '../types/revenue.types';
import { mockBoostPlans, mockBoostCampaigns, mockAdvertisements, mockPromotionPayments } from '../data/revenue.mock';
import { loadAdminData, saveAdminData } from '../hooks/useAdminStorage';
import type { AdminUser } from '../types/admin.types';
import { auditService } from './audit.service';
import { notificationsService } from './notifications.service';

const BOOST_PLANS_KEY = 'lk_admin_boost_plans';
const BOOST_CAMPAIGNS_KEY = 'lk_admin_boost_campaigns';
const ADS_KEY = 'lk_admin_advertisements';
const PAYMENTS_KEY = 'lk_admin_promotion_payments';

export const revenueService = {
  getBoostPlans: (): BoostPlan[] => {
    return loadAdminData<BoostPlan[]>(BOOST_PLANS_KEY, mockBoostPlans);
  },

  getBoostCampaigns: (): BoostCampaign[] => {
    return loadAdminData<BoostCampaign[]>(BOOST_CAMPAIGNS_KEY, mockBoostCampaigns);
  },

  getAdvertisements: (): AdvertisementCampaign[] => {
    return loadAdminData<AdvertisementCampaign[]>(ADS_KEY, mockAdvertisements);
  },

  getPayments: (): PromotionPayment[] => {
    return loadAdminData<PromotionPayment[]>(PAYMENTS_KEY, mockPromotionPayments);
  },

  updateAdStatus: (
    id: string,
    status: AdStatus,
    notes: string,
    admin: AdminUser
  ): AdvertisementCampaign => {
    const ads = revenueService.getAdvertisements();
    const idx = ads.findIndex((a) => a.id === id);
    if (idx === -1) throw new Error(`Ad with ID ${id} not found`);

    const ad = ads[idx];
    const prevStatus = ad.status;

    const updated: AdvertisementCampaign = {
      ...ad,
      status,
    };

    ads[idx] = updated;
    saveAdminData(ADS_KEY, ads);

    auditService.logAction(
      admin.id,
      admin.name,
      admin.role,
      `Update Ad Status: ${status}`,
      'revenue',
      'ad',
      id,
      prevStatus,
      status
    );

    let notificationType: 'info' | 'success' | 'warning' | 'error' = 'info';
    if (status === 'Active' || status === 'Approved') notificationType = 'success';
    if (status === 'Rejected') notificationType = 'error';

    notificationsService.addNotification(
      `Ad Campaign ${status}`,
      `Ad Campaign "${ad.campaignName}" status updated to ${status} by ${admin.name}. Note: ${notes || 'None'}`,
      notificationType
    );

    return updated;
  },

  refundPayment: (
    id: string,
    reason: string,
    admin: AdminUser
  ): PromotionPayment => {
    const payments = revenueService.getPayments();
    const idx = payments.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error(`Payment with reference ${id} not found`);

    const payment = payments[idx];
    const prevStatus = payment.status;

    if (prevStatus === 'Refunded') {
      throw new Error('Payment has already been refunded.');
    }

    const updated: PromotionPayment = {
      ...payment,
      status: 'Refunded',
    };

    payments[idx] = updated;
    saveAdminData(PAYMENTS_KEY, payments);

    auditService.logAction(
      admin.id,
      admin.name,
      admin.role,
      `Refund Promotion Payment`,
      'revenue',
      'payment',
      id,
      prevStatus,
      'Refunded'
    );

    notificationsService.addNotification(
      `Promotion Refund Processed`,
      `Refund of ₹${payment.total.toLocaleString()} processed for invoice ${payment.invoiceNumber} by ${admin.name}. Reason: ${reason}`,
      'warning'
    );

    return updated;
  },
};
export {};
