import type { AdminUser, AdminRole, Permission } from '../types/admin.types';
import { loadAdminData, saveAdminData } from '../hooks/useAdminStorage';

const SESSION_KEY = 'lk_admin_session';

const ROLE_PERMISSIONS: Record<AdminRole, Permission[]> = {
  superadmin: [
    'dashboard.view',
    'users.view', 'users.edit', 'users.suspend',
    'stores.view', 'stores.approve', 'stores.reject', 'stores.suspend',
    'listings.view', 'listings.approve', 'listings.reject',
    'products.view', 'products.approve', 'products.reject',
    'promotions.view', 'promotions.manage',
    'advertisements.view', 'advertisements.approve',
    'payments.view', 'refunds.manage',
    'settings.view', 'settings.edit',
    'audit.view',
  ],
  platform: [
    'dashboard.view',
    'users.view', 'users.edit', 'users.suspend',
    'stores.view', 'stores.approve', 'stores.reject', 'stores.suspend',
    'listings.view', 'listings.approve', 'listings.reject',
    'products.view', 'products.approve', 'products.reject',
    'settings.view',
  ],
  store_manager: [
    'dashboard.view',
    'stores.view', 'stores.approve', 'stores.reject', 'stores.suspend',
  ],
  moderator: [
    'dashboard.view',
    'listings.view', 'listings.approve', 'listings.reject',
    'products.view', 'products.approve', 'products.reject',
  ],
  advertiser: [
    'dashboard.view',
    'promotions.view', 'promotions.manage',
    'advertisements.view', 'advertisements.approve',
  ],
  support: [
    'dashboard.view',
    'users.view',
    'stores.view',
  ],
  content: [
    'dashboard.view',
    'settings.view',
  ],
  finance: [
    'dashboard.view',
    'payments.view', 'refunds.manage',
  ],
  analyst: [
    'dashboard.view',
  ],
};

const MOCK_ACCOUNTS: Record<string, { name: string; role: AdminRole }> = {
  'superadmin@localkart.demo': { name: 'Amit Patel', role: 'superadmin' },
  'platform@localkart.demo': { name: 'Vikram Singh', role: 'platform' },
  'storemanager@localkart.demo': { name: 'Sarah Khan', role: 'store_manager' },
  'moderator@localkart.demo': { name: 'John Doe', role: 'moderator' },
  'advertising@localkart.demo': { name: 'Elena Rostova', role: 'advertiser' },
  'support@localkart.demo': { name: 'Rahul Verma', role: 'support' },
  'finance@localkart.demo': { name: 'Nisha Gupta', role: 'finance' },
  'analyst@localkart.demo': { name: 'Kunal Sen', role: 'analyst' },
};

const MOCK_PASSWORD = 'localkart123';

export const adminAuthService = {
  login: async (email: string, password: string, selectedRole?: AdminRole): Promise<AdminUser> => {
    // Artificial delay to simulate API call
    await new Promise((resolve) => setTimeout(resolve, 800));

    const normalizedEmail = email.toLowerCase().trim();
    if (password !== MOCK_PASSWORD) {
      throw new Error('Invalid credentials');
    }

    const account = MOCK_ACCOUNTS[normalizedEmail];
    if (!account) {
      throw new Error('Account not found');
    }

    // Allow overriding role during login for demo convenience
    const role = selectedRole || account.role;

    const user: AdminUser = {
      id: `ADM-${role.substring(0, 3).toUpperCase()}`,
      name: account.name,
      email: normalizedEmail,
      role,
      avatarUrl: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(account.name)}`,
    };

    saveAdminData(SESSION_KEY, user);
    return user;
  },

  getCurrentSession: (): AdminUser | null => {
    return loadAdminData<AdminUser | null>(SESSION_KEY, null);
  },

  logout: (): void => {
    localStorage.removeItem(SESSION_KEY);
  },

  getPermissionsForRole: (role: AdminRole): Permission[] => {
    return ROLE_PERMISSIONS[role] || [];
  },

  hasPermission: (userRole: AdminRole, permission: Permission): boolean => {
    const permissions = ROLE_PERMISSIONS[userRole] || [];
    return permissions.includes(permission);
  },
};
export { MOCK_PASSWORD };
