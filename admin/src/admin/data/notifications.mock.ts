import type { MockNotification } from '../types/admin.types';

export const mockNotifications: MockNotification[] = [
  {
    id: 'NOT-001',
    title: 'New Store Application',
    message: 'Store "Sri Balaji Electronics" has submitted a new registration application.',
    type: 'info',
    read: false,
    timestamp: '2026-07-11T10:30:00Z',
  },
  {
    id: 'NOT-002',
    title: 'Store Changes Submitted',
    message: 'Store "Fresh Basket Organics" updated their business registration documents.',
    type: 'success',
    read: false,
    timestamp: '2026-07-11T08:15:00Z',
  },
  {
    id: 'NOT-003',
    title: 'Reported Listing Alert',
    message: 'Listing "Used iPhone 14 Pro" has been reported for suspected fraud.',
    type: 'warning',
    read: true,
    timestamp: '2026-07-10T16:45:00Z',
  },
];
