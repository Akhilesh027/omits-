import type { MockNotification } from '../types/admin.types';
import { loadAdminData, saveAdminData } from '../hooks/useAdminStorage';
import { mockNotifications } from '../data/notifications.mock';

const NOTIFICATIONS_KEY = 'lk_admin_notifications';

export const notificationsService = {
  getNotifications: (): MockNotification[] => {
    return loadAdminData<MockNotification[]>(NOTIFICATIONS_KEY, mockNotifications);
  },

  addNotification: (
    title: string,
    message: string,
    type: 'info' | 'success' | 'warning' | 'error' = 'info'
  ): MockNotification => {
    const notifications = loadAdminData<MockNotification[]>(NOTIFICATIONS_KEY, mockNotifications);
    const newNotification: MockNotification = {
      id: `NOT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      title,
      message,
      type,
      read: false,
      timestamp: new Date().toISOString(),
    };
    const updated = [newNotification, ...notifications];
    saveAdminData(NOTIFICATIONS_KEY, updated);
    return newNotification;
  },

  markAsRead: (id: string): void => {
    const notifications = loadAdminData<MockNotification[]>(NOTIFICATIONS_KEY, mockNotifications);
    const updated = notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
    saveAdminData(NOTIFICATIONS_KEY, updated);
  },

  markAllAsRead: (): void => {
    const notifications = loadAdminData<MockNotification[]>(NOTIFICATIONS_KEY, mockNotifications);
    const updated = notifications.map((n) => ({ ...n, read: true }));
    saveAdminData(NOTIFICATIONS_KEY, updated);
  },
};
