import { mockDashboardStats } from '../data/dashboard.mock';
import { storesService } from './stores.service';

export const dashboardService = {
  getStats: () => {
    const stores = storesService.getStores();
    
    // Count actual statuses from our local database
    const pendingCount = stores.filter(s => s.status === 'Submitted' || s.status === 'Under Review').length;
    const approvedCount = stores.filter(s => s.status === 'Approved').length;

    // We can offset the mock totals with our changes to make the dashboard feel real!
    // Initially we have 1 Submitted, 1 Under Review. Total pending = 2 in our local list, but 37 in global.
    // Let's compute a dynamic dashboard stat.
    const basePending = 37;
    // Difference relative to initial mock stores which had 2 pending (ST-001 is Submitted, ST-003 is Under Review)
    const initialPendingLocalCount = 2;
    const pendingOffset = pendingCount - initialPendingLocalCount;

    return {
      ...mockDashboardStats,
      pendingStores: Math.max(0, basePending + pendingOffset),
      totalStores: mockDashboardStats.totalStores + (approvedCount - 1), // ST-002 was initially approved
    };
  },
};
