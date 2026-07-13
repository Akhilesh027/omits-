import type { BoostPlan, BoostCampaign, AdvertisementCampaign, PromotionPayment } from '../types/revenue.types';

export const mockBoostPlans: BoostPlan[] = [
  { id: 'BP-01', name: 'Refresh Listing (Instant bump)', durationDays: 1, price: 99, targetCategory: 'All', active: true },
  { id: 'BP-02', name: 'Basic Boost (7 Days Highlight)', durationDays: 7, price: 299, targetCategory: 'All', active: true },
  { id: 'BP-03', name: 'Featured Listing (15 Days Homepage)', durationDays: 15, price: 699, targetCategory: 'All', active: true },
  { id: 'BP-04', name: 'Premium Category Banner Spotlight', durationDays: 30, price: 1499, targetCategory: 'Electronics', active: true },
];

export const mockBoostCampaigns: BoostCampaign[] = [
  {
    id: 'BC-001',
    sellerId: 'USR-004',
    sellerName: 'Rahul Bajaj',
    listingId: 'LIS-001',
    listingTitle: 'iPhone 14 Pro Max - 256GB - Space Black',
    planId: 'BP-03',
    planName: 'Featured Listing (15 Days Homepage)',
    amount: 699,
    startDate: '2026-07-06T10:00:00Z',
    endDate: '2026-07-21T10:00:00Z',
    impressions: 4210,
    clicks: 384,
    status: 'Active',
  },
  {
    id: 'BC-002',
    sellerId: 'USR-007',
    sellerName: 'Anjali Verma',
    listingId: 'LIS-004',
    listingTitle: 'Zara Floral Print Dress - Size M',
    planId: 'BP-02',
    planName: 'Basic Boost (7 Days Highlight)',
    amount: 299,
    startDate: '2026-07-10T12:00:00Z',
    endDate: '2026-07-17T12:00:00Z',
    impressions: 890,
    clicks: 45,
    status: 'Active',
  },
];

export const mockAdvertisements: AdvertisementCampaign[] = [
  {
    id: 'AD-001',
    campaignName: 'Samsung S24 Monsoon Fest',
    advertiserName: 'Sri Balaji Electronics',
    adType: 'Homepage Banner',
    desktopCreative: 'https://placehold.co/1200x400/6d28d9/ffffff?text=Samsung+S24+Launch+Fest',
    mobileCreative: 'https://placehold.co/600x400/6d28d9/ffffff?text=Samsung+S24+Launch',
    destinationLink: 'https://localkart.demo/store/ST-001',
    targetCity: 'Hyderabad',
    targetPincode: '500072',
    startDate: '2026-07-01T00:00:00Z',
    endDate: '2026-07-31T00:00:00Z',
    budget: 8000,
    status: 'Active',
    impressions: 18450,
    clicks: 1420,
  },
  {
    id: 'AD-002',
    campaignName: 'Fresh Alphonso Mangoes Promotion',
    advertiserName: 'Fresh Basket Organics',
    adType: 'Category Banner',
    desktopCreative: 'https://placehold.co/1200x400/10b981/ffffff?text=Organic+Alphonso+Mangoes+Fest',
    mobileCreative: 'https://placehold.co/600x400/10b981/ffffff?text=Organic+Mangoes+20%25+Off',
    destinationLink: 'https://localkart.demo/store/ST-002',
    targetCity: 'Bangalore',
    targetPincode: '560038',
    startDate: '2026-07-05T00:00:00Z',
    endDate: '2026-07-20T00:00:00Z',
    budget: 4500,
    status: 'Active',
    impressions: 9400,
    clicks: 852,
  },
  {
    id: 'AD-003',
    campaignName: 'Premium Dining Room collection',
    advertiserName: 'Kothari Furniture Mart',
    adType: 'Sponsored Store Card',
    desktopCreative: 'https://placehold.co/400x300/b45309/ffffff?text=Teakwood+Collection+2026',
    mobileCreative: 'https://placehold.co/400x300/b45309/ffffff?text=Teakwood+Furniture',
    destinationLink: 'https://localkart.demo/store/ST-003',
    targetCity: 'Pune',
    targetPincode: '411057',
    startDate: '2026-07-12T00:00:00Z',
    endDate: '2026-07-27T00:00:00Z',
    budget: 3500,
    status: 'Pending Review',
    impressions: 0,
    clicks: 0,
  },
];

export const mockPromotionPayments: PromotionPayment[] = [
  {
    id: 'TXN-9021',
    payerName: 'Venkata Rao',
    payerEmail: 'contact@balajielectronics.demo',
    promotionType: 'Banner Advertisement',
    amount: 8000,
    tax: 1440,
    total: 9440,
    paymentMethod: 'UPI (GPay)',
    status: 'Successful',
    createdAt: '2026-07-01T09:12:00Z',
    invoiceNumber: 'INV-2026-001',
  },
  {
    id: 'TXN-9022',
    payerName: 'Priya Sharma',
    payerEmail: 'info@freshbasket.demo',
    promotionType: 'Banner Advertisement',
    amount: 4500,
    tax: 810,
    total: 5310,
    paymentMethod: 'NetBanking (HDFC)',
    status: 'Successful',
    createdAt: '2026-07-05T11:20:00Z',
    invoiceNumber: 'INV-2026-002',
  },
  {
    id: 'TXN-9023',
    payerName: 'Rahul Bajaj',
    payerEmail: 'rahul.bajaj@mail.demo',
    promotionType: 'Listing Boost',
    amount: 699,
    tax: 125,
    total: 824,
    paymentMethod: 'Credit Card',
    status: 'Successful',
    createdAt: '2026-07-06T09:45:00Z',
    invoiceNumber: 'INV-2026-003',
  },
];

// Generate remaining 23 boost campaigns dynamically
const plans = [
  { id: 'BP-01', name: 'Refresh Listing', price: 99 },
  { id: 'BP-02', name: 'Basic Boost', price: 299 },
  { id: 'BP-03', name: 'Featured Listing', price: 699 },
];
const payers = [
  { name: 'Sandeep Sen', email: 'sandeep@mail.demo' },
  { name: 'Anjali Verma', email: 'anjali@mail.demo' },
  { name: 'Vikram Gupta', email: 'vikram@mail.demo' },
  { name: 'Neha Reddy', email: 'neha@mail.demo' },
];

for (let i = 4; i <= 25; i++) {
  const plan = plans[i % plans.length];
  const payer = payers[i % payers.length];
  const amt = plan.price;
  const tax = Math.round(amt * 0.18);
  const total = amt + tax;
  const status = i % 10 === 0 ? 'Expired' : 'Active';

  mockBoostCampaigns.push({
    id: `BC-${String(i).padStart(3, '0')}`,
    sellerId: `USR-${String(10 + i).slice(1)}`,
    sellerName: payer.name,
    listingId: `LIS-${String(10 + i).slice(1)}`,
    listingTitle: `Mock Classified Listing Item ${i}`,
    planId: plan.id,
    planName: plan.name,
    amount: amt,
    startDate: new Date(Date.now() - (i % 5) * 24 * 60 * 60 * 1000).toISOString(),
    endDate: new Date(Date.now() + (i % 7) * 24 * 60 * 60 * 1000).toISOString(),
    impressions: i * 210,
    clicks: i * 18,
    status,
  });

  mockPromotionPayments.push({
    id: `TXN-${9020 + i}`,
    payerName: payer.name,
    payerEmail: payer.email,
    promotionType: 'Listing Boost',
    amount: amt,
    tax,
    total,
    paymentMethod: i % 2 === 0 ? 'UPI' : 'Card',
    status: 'Successful',
    createdAt: new Date(Date.now() - (i % 4) * 24 * 60 * 60 * 1000).toISOString(),
    invoiceNumber: `INV-2026-${String(100 + i).slice(1)}`,
  });
}

// Generate remaining 17 ads dynamically
const adTypes: ('Homepage Banner' | 'Category Banner' | 'Pincode Spotlight' | 'Sponsored Store Card')[] = ['Homepage Banner', 'Category Banner', 'Pincode Spotlight', 'Sponsored Store Card'];
const adStatuses: any[] = ['Active', 'Active', 'Pending Review', 'Expired', 'Paused'];

for (let i = 4; i <= 20; i++) {
  const adType = adTypes[i % adTypes.length];
  const status = adStatuses[i % adStatuses.length];

  mockAdvertisements.push({
    id: `AD-${String(i).padStart(3, '0')}`,
    campaignName: `Mock ${adType} Campaign ${i}`,
    advertiserName: `Advertiser Shop ${i}`,
    adType,
    desktopCreative: `https://placehold.co/1200x400/1e293b/ffffff?text=Display+Creative+Banner+${i}`,
    mobileCreative: `https://placehold.co/600x400/1e293b/ffffff?text=Creative+Mobile+${i}`,
    destinationLink: `https://localkart.demo/store/ST-${String(100 + i).slice(1)}`,
    targetCity: ['Hyderabad', 'Bangalore', 'Chennai'][i % 3],
    targetPincode: ['500072', '560038', '600040'][i % 3],
    startDate: new Date(Date.now() - (i % 3) * 24 * 60 * 60 * 1000).toISOString(),
    endDate: new Date(Date.now() + (i % 6) * 24 * 60 * 60 * 1000).toISOString(),
    budget: i % 2 === 0 ? 5000 : 3500,
    status,
    impressions: status === 'Active' ? i * 432 : 0,
    clicks: status === 'Active' ? i * 29 : 0,
  });
}
