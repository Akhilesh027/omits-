import type { UserReport, SupportTicket, BuyerEnquiry } from '../types/safety.types';

export const mockReports: UserReport[] = [
  {
    id: 'REP-001',
    reporterName: 'Amit Patel',
    reportedEntityId: 'LIS-003',
    reportedEntityType: 'listing',
    reportedEntityName: 'Hero Lectro C8 Electric Cycle',
    reason: 'Fraud',
    description: 'The seller is posting stock images from Google and demanding an advance deposit on WhatsApp before showing the item.',
    evidenceImage: 'https://placehold.co/400x300/e2e8f0/000000?text=WhatsApp+Screenshot+Evidence',
    status: 'Open',
    createdAt: '2026-07-08T09:00:00Z',
  },
  {
    id: 'REP-002',
    reporterName: 'Anisha Sen',
    reportedEntityId: 'ST-006',
    reportedEntityType: 'store',
    reportedEntityName: 'Apex Sports Academy Store',
    reason: 'Fake store',
    description: 'This store is selling fake duplicates of Yonex rackets. The serial number is counterfeit.',
    status: 'Under Review',
    createdAt: '2026-07-05T11:00:00Z',
  },
];

export const mockSupportTickets: SupportTicket[] = [
  {
    id: 'TCK-101',
    customerName: 'Priya Sharma',
    customerEmail: 'info@freshbasket.demo',
    category: 'Payment Issue',
    priority: 'High',
    status: 'Open',
    description: 'Completed UPI payment for Category banner advertisement, but the campaign status is still showing Pending Payment.',
    createdAt: '2026-07-11T12:00:00Z',
  },
  {
    id: 'TCK-102',
    customerName: 'Rajesh Kothari',
    customerEmail: 'kotharifurniture@demo.com',
    category: 'Store Suspension',
    priority: 'Urgent',
    status: 'In Progress',
    description: 'My store details have been marked changes requested. I uploaded the trade license, please verify urgently.',
    createdAt: '2026-07-11T13:30:00Z',
    assignedTo: 'Sarah Khan',
  },
];

export const mockEnquiries: BuyerEnquiry[] = [
  {
    id: 'ENQ-201',
    buyerName: 'Vikram Singh',
    buyerPhone: '+91 99000 11223',
    sellerName: 'Venkata Rao',
    storeName: 'Sri Balaji Electronics',
    productName: 'Samsung Galaxy S24 Ultra',
    channel: 'Website lead',
    message: 'Is the phone in original box with billing warranty? What is the final price?',
    status: 'New',
    createdAt: '2026-07-11T16:00:00Z',
  },
];

// Generate remaining reports dynamically to hit 25
const reportReasons = ['Spam', 'Incorrect price', 'Fraud', 'Fake listing', 'Prohibited product'];
const reportStatuses: any[] = ['Open', 'Under Review', 'Resolved', 'Rejected', 'Escalated'];

for (let i = 3; i <= 25; i++) {
  const reason = reportReasons[i % reportReasons.length];
  const status = reportStatuses[i % reportStatuses.length];

  mockReports.push({
    id: `REP-${String(i).padStart(3, '0')}`,
    reporterName: `Reporter User ${i}`,
    reportedEntityId: i % 2 === 0 ? `LIS-${String(10 + i).slice(1)}` : `ST-${String(10 + i).slice(1)}`,
    reportedEntityType: i % 2 === 0 ? 'listing' : 'store',
    reportedEntityName: i % 2 === 0 ? `Mock Listing Item ${i}` : `Mock Store Shop ${i}`,
    reason,
    description: `Reported for ${reason.toLowerCase()}. Placed description details mismatching actual store listings.`,
    status,
    createdAt: new Date(Date.now() - i * 2 * 24 * 60 * 60 * 1000).toISOString(),
  });
}

// Generate remaining enquiries to hit 30
const enquiryChannels: ('Website lead' | 'WhatsApp click' | 'Phone click' | 'Chat')[] = ['Website lead', 'WhatsApp click', 'Phone click', 'Chat'];
const enquiryStatuses: any[] = ['New', 'Opened', 'Responded', 'Converted', 'Closed'];

for (let i = 2; i <= 30; i++) {
  mockEnquiries.push({
    id: `ENQ-${String(i).padStart(3, '0')}`,
    buyerName: `Buyer Name ${i}`,
    buyerPhone: `+91 99123 ${String(10000 + i).slice(1)}`,
    sellerName: `Seller Merchant ${i}`,
    productName: `Product Item ${i}`,
    channel: enquiryChannels[i % enquiryChannels.length],
    message: `Interested in buying. Please share shop timings and locations.`,
    status: enquiryStatuses[i % enquiryStatuses.length],
    createdAt: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString(),
  });
}
