import type { ClassifiedListing } from '../types/listing.types';

export const mockListings: ClassifiedListing[] = [
  {
    id: 'LIS-001',
    title: 'iPhone 14 Pro Max - 256GB - Space Black',
    sellerId: 'USR-004',
    sellerName: 'Rahul Bajaj',
    category: 'Electronics',
    price: 85000,
    condition: 'Used - Like New',
    city: 'Hyderabad',
    pincode: '500032',
    status: 'Live',
    views: 342,
    reportsCount: 0,
    featured: true,
    images: ['https://placehold.co/400x300/6d28d9/ffffff?text=iPhone+14+Pro'],
    description: 'Perfect condition iPhone 14 Pro Max. 256GB. Battery health 92%. Bill, box, and charger available.',
    createdAt: '2026-07-05T12:00:00Z',
  },
  {
    id: 'LIS-002',
    title: 'Solid Teak Wood Dining Table 6-Seater',
    sellerId: 'USR-003',
    sellerName: 'Rajesh Kothari',
    category: 'Home & Kitchen',
    price: 32000,
    condition: 'New',
    city: 'Pune',
    pincode: '411057',
    status: 'Pending Review',
    views: 12,
    reportsCount: 0,
    featured: false,
    images: ['https://placehold.co/400x300/b45309/ffffff?text=Dining+Table'],
    description: 'Premium quality solid teak wood dining table directly from manufacturing unit. Glass top included.',
    createdAt: '2026-07-11T14:00:00Z',
  },
  {
    id: 'LIS-003',
    title: 'Hero Lectro C8 Electric Cycle',
    sellerId: 'USR-006',
    sellerName: 'Amit Sharma',
    category: 'Sports & Outdoors',
    price: 22000,
    condition: 'Used - Good',
    city: 'Bangalore',
    pincode: '560038',
    status: 'Reported',
    views: 154,
    reportsCount: 3,
    featured: false,
    images: ['https://placehold.co/400x300/10b981/ffffff?text=Electric+Cycle'],
    description: 'Electric cycle in clean working condition. Runs 25km on single charge. Battery charger included.',
    createdAt: '2026-07-08T09:00:00Z',
    moderationNote: 'Reported multiple times for matching images found on Google.',
  },
  {
    id: 'LIS-004',
    title: 'Zara Floral Print Dress - Size M',
    sellerId: 'USR-007',
    sellerName: 'Anjali Verma',
    category: 'Fashion',
    price: 1800,
    condition: 'Used - Like New',
    city: 'Chennai',
    pincode: '600040',
    status: 'Live',
    views: 89,
    reportsCount: 0,
    featured: false,
    images: ['https://placehold.co/400x300/db2777/ffffff?text=Zara+Dress'],
    description: 'Worn only once. Zara brand original summer wear. In pristine condition with tags.',
    createdAt: '2026-07-10T15:30:00Z',
  },
  {
    id: 'LIS-005',
    title: 'Study Table with Bookshelf attachment',
    sellerId: 'USR-008',
    sellerName: 'Vikram Gupta',
    category: 'Home & Kitchen',
    price: 3500,
    condition: 'Used - Fair',
    city: 'Mumbai',
    pincode: '400001',
    status: 'Sold',
    views: 201,
    reportsCount: 0,
    featured: false,
    images: ['https://placehold.co/400x300/3b82f6/ffffff?text=Study+Table'],
    description: 'Wooden study table with drawers and overhead bookshelf. Sturdy build, has minor scratches.',
    createdAt: '2026-06-25T11:00:00Z',
  },
];

// Generate 55 additional mock listings to hit 60 records
const listCategories = ['Electronics', 'Home & Kitchen', 'Fashion', 'Sports & Outdoors', 'Books & Hobby', 'Automotive', 'Real Estate'];
const conditions: ('New' | 'Used - Like New' | 'Used - Good' | 'Used - Fair')[] = ['New', 'Used - Like New', 'Used - Good', 'Used - Fair'];
const listCities = ['Hyderabad', 'Bangalore', 'Chennai', 'Mumbai', 'Pune'];
const listSellers = [
  { id: 'USR-004', name: 'Rahul Bajaj' },
  { id: 'USR-006', name: 'Amit Sharma' },
  { id: 'USR-007', name: 'Anjali Verma' },
  { id: 'USR-008', name: 'Vikram Gupta' },
  { id: 'USR-009', name: 'Divya Reddy' },
];
const statuses = ['Live', 'Pending Review', 'Live', 'Rejected', 'Reported', 'Expired', 'Sold'];

for (let i = 6; i <= 60; i++) {
  const cat = listCategories[i % listCategories.length];
  const cond = conditions[i % conditions.length];
  const city = listCities[i % listCities.length];
  const seller = listSellers[i % listSellers.length];
  const pin = city === 'Hyderabad' ? '500072' : city === 'Bangalore' ? '560038' : city === 'Chennai' ? '600040' : city === 'Pune' ? '411057' : '400001';
  const status = statuses[i % statuses.length] as any;

  mockListings.push({
    id: `LIS-${String(i).padStart(3, '0')}`,
    title: `Mock ${cond} ${cat} Product ${i}`,
    sellerId: seller.id,
    sellerName: seller.name,
    category: cat,
    price: (i * 240) % 15000 + 499,
    condition: cond,
    city,
    pincode: pin,
    status,
    views: i * 15 + 4,
    reportsCount: status === 'Reported' ? i % 3 + 1 : 0,
    featured: i % 8 === 0,
    images: [`https://placehold.co/400x300/1e293b/ffffff?text=${encodeURIComponent(cat)}+${i}`],
    description: `This is a high quality mock classified listing for ${cat} items located in ${city}. Original owner verification docs submitted.`,
    createdAt: new Date(Date.now() - i * 1.5 * 24 * 60 * 60 * 1000).toISOString(),
    moderationNote: status === 'Rejected' ? 'Incomplete product specifications and duplicate description' : undefined,
  });
}
