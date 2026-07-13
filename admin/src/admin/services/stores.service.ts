import type { StoreDetails, StoreStatus } from '../types/store.types';
import type { AdminUser } from '../types/admin.types';
import { loadAdminData, saveAdminData } from '../hooks/useAdminStorage';
import { mockStores } from '../data/stores.mock';
import { auditService } from './audit.service';
import { notificationsService } from './notifications.service';

const STORES_KEY = 'lk_admin_stores';

export const storesService = {
  getStores: (): StoreDetails[] => {
    return loadAdminData<StoreDetails[]>(STORES_KEY, mockStores);
  },

  getStoreById: (id: string): StoreDetails | undefined => {
    const stores = storesService.getStores();
    return stores.find((s) => s.id === id);
  },

  updateStoreStatus: (
    id: string,
    status: StoreStatus,
    notes: string,
    admin: AdminUser
  ): StoreDetails => {
    const stores = storesService.getStores();
    const storeIndex = stores.findIndex((s) => s.id === id);
    if (storeIndex === -1) {
      throw new Error(`Store with ID ${id} not found`);
    }

    const store = stores[storeIndex];
    const oldStatus = store.status;

    const updatedStore: StoreDetails = {
      ...store,
      status,
      verificationNotes: notes || undefined,
      verified: status === 'Approved' ? true : status === 'Rejected' ? false : store.verified,
    };

    stores[storeIndex] = updatedStore;
    saveAdminData(STORES_KEY, stores);

    // Create Audit Log
    auditService.logAction(
      admin.id,
      admin.name,
      admin.role,
      `Update Status: ${status}`,
      'stores',
      'store',
      id,
      oldStatus,
      status
    );

    // Create Notification
    let notificationType: 'info' | 'success' | 'warning' | 'error' = 'info';
    if (status === 'Approved') notificationType = 'success';
    if (status === 'Rejected') notificationType = 'error';
    if (status === 'Changes Requested') notificationType = 'warning';

    notificationsService.addNotification(
      `Store ${status}`,
      `Store "${store.name}" status updated from ${oldStatus} to ${status} by ${admin.name}.`,
      notificationType
    );

    return updatedStore;
  },

  toggleStoreVerification: (id: string, admin: AdminUser): StoreDetails => {
    const stores = storesService.getStores();
    const storeIndex = stores.findIndex((s) => s.id === id);
    if (storeIndex === -1) {
      throw new Error(`Store with ID ${id} not found`);
    }

    const store = stores[storeIndex];
    const prevVerified = !!store.verified;

    const updatedStore: StoreDetails = {
      ...store,
      verified: !prevVerified,
    };

    stores[storeIndex] = updatedStore;
    saveAdminData(STORES_KEY, stores);

    auditService.logAction(
      admin.id,
      admin.name,
      admin.role,
      `Toggle Verification`,
      'stores',
      'store',
      id,
      prevVerified ? 'Verified' : 'Unverified',
      (!prevVerified) ? 'Verified' : 'Unverified'
    );

    notificationsService.addNotification(
      `Store Verification Toggled`,
      `Store "${store.name}" verification badge toggled to ${!prevVerified ? 'VERIFIED' : 'UNVERIFIED'} by ${admin.name}.`,
      !prevVerified ? 'success' : 'warning'
    );

    return updatedStore;
  },

  toggleStoreFeatured: (id: string, admin: AdminUser): StoreDetails => {
    const stores = storesService.getStores();
    const storeIndex = stores.findIndex((s) => s.id === id);
    if (storeIndex === -1) {
      throw new Error(`Store with ID ${id} not found`);
    }

    const store = stores[storeIndex];
    const prevFeatured = !!store.featured;

    const updatedStore: StoreDetails = {
      ...store,
      featured: !prevFeatured,
    };

    stores[storeIndex] = updatedStore;
    saveAdminData(STORES_KEY, stores);

    auditService.logAction(
      admin.id,
      admin.name,
      admin.role,
      `Toggle Featured`,
      'stores',
      'store',
      id,
      prevFeatured ? 'Featured' : 'Standard',
      (!prevFeatured) ? 'Featured' : 'Standard'
    );

    notificationsService.addNotification(
      `Store Featured Toggled`,
      `Store "${store.name}" feature placement toggled to ${!prevFeatured ? 'FEATURED' : 'STANDARD'} by ${admin.name}.`,
      'success'
    );

    return updatedStore;
  },

  updateProductStatus: (
    storeId: string,
    productId: string,
    status: 'Draft' | 'Pending' | 'Approved' | 'Rejected',
    admin: AdminUser
  ): StoreDetails => {
    const stores = storesService.getStores();
    const storeIndex = stores.findIndex((s) => s.id === storeId);
    if (storeIndex === -1) throw new Error(`Store with ID ${storeId} not found`);

    const store = stores[storeIndex];
    const products = store.products.map((p) => {
      if (p.id === productId) {
        return { ...p, status };
      }
      return p;
    });

    const updatedStore: StoreDetails = {
      ...store,
      products,
    };

    stores[storeIndex] = updatedStore;
    saveAdminData(STORES_KEY, stores);

    auditService.logAction(
      admin.id,
      admin.name,
      admin.role,
      `Update Product Status: ${status}`,
      'products',
      'product',
      productId,
      undefined,
      status
    );

    return updatedStore;
  },

  resetDemoData: (): void => {
    localStorage.removeItem(STORES_KEY);
    localStorage.removeItem('lk_admin_audit_logs');
    localStorage.removeItem('lk_admin_notifications');
    window.location.reload();
  },
};
