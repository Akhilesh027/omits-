import type { UserProfile } from '../data/users.mock';
import { mockUsers } from '../data/users.mock';
import { loadAdminData, saveAdminData } from '../hooks/useAdminStorage';
import type { AdminUser } from '../types/admin.types';
import { auditService } from './audit.service';
import { notificationsService } from './notifications.service';

const USERS_KEY = 'lk_admin_users';

export const usersService = {
  getUsers: (): UserProfile[] => {
    return loadAdminData<UserProfile[]>(USERS_KEY, mockUsers);
  },

  getUserById: (id: string): UserProfile | undefined => {
    const users = usersService.getUsers();
    return users.find((u) => u.id === id);
  },

  updateUserStatus: (
    id: string,
    status: 'active' | 'suspended' | 'blocked',
    notes: string,
    admin: AdminUser
  ): UserProfile => {
    const users = usersService.getUsers();
    const idx = users.findIndex((u) => u.id === id);
    if (idx === -1) throw new Error(`User with ID ${id} not found`);

    const user = users[idx];
    const prevStatus = user.status;

    const updated: UserProfile = {
      ...user,
      status,
    };

    users[idx] = updated;
    saveAdminData(USERS_KEY, users);

    auditService.logAction(
      admin.id,
      admin.name,
      admin.role,
      `Update User Status: ${status}`,
      'users',
      'user',
      id,
      prevStatus,
      status
    );

    notificationsService.addNotification(
      `User ${status === 'active' ? 'Reactivated' : 'Suspended'}`,
      `User account for "${user.name}" has been ${status} by ${admin.name}. Note: ${notes || 'No reason specified'}`,
      status === 'active' ? 'info' : 'error'
    );

    return updated;
  },

  toggleUserVerification: (id: string, admin: AdminUser): UserProfile => {
    const users = usersService.getUsers();
    const idx = users.findIndex((u) => u.id === id);
    if (idx === -1) throw new Error(`User with ID ${id} not found`);

    const user = users[idx];
    const prevVerified = user.verified;

    const updated: UserProfile = {
      ...user,
      verified: !prevVerified,
    };

    users[idx] = updated;
    saveAdminData(USERS_KEY, users);

    auditService.logAction(
      admin.id,
      admin.name,
      admin.role,
      `Toggle User Verification`,
      'users',
      'user',
      id,
      prevVerified ? 'Verified' : 'Unverified',
      (!prevVerified) ? 'Verified' : 'Unverified'
    );

    return updated;
  },
};
export {};
