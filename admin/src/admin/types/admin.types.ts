export type AdminRole =
  | 'superadmin'
  | 'platform'
  | 'store_manager'
  | 'moderator'
  | 'advertiser'
  | 'support'
  | 'content'
  | 'finance'
  | 'analyst';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  avatarUrl?: string;
}

export type Permission =
  | 'dashboard.view'
  | 'users.view' | 'users.edit' | 'users.suspend'
  | 'stores.view' | 'stores.approve' | 'stores.reject' | 'stores.suspend'
  | 'listings.view' | 'listings.approve' | 'listings.reject'
  | 'products.view' | 'products.approve' | 'products.reject'
  | 'promotions.view' | 'promotions.manage'
  | 'advertisements.view' | 'advertisements.approve'
  | 'payments.view' | 'refunds.manage'
  | 'settings.view' | 'settings.edit'
  | 'audit.view';

export interface AuditLog {
  id: string;
  adminId: string;
  adminName: string;
  adminRole: AdminRole;
  action: string;
  module: string;
  entityType: string;
  entityId: string;
  previousValue?: string;
  newValue?: string;
  timestamp: string;
}

export interface MockNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  timestamp: string;
}

export type AdminActionResult<T> = {
  success: boolean;
  message: string;
  data?: T;
};

export type PaginatedResult<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};
