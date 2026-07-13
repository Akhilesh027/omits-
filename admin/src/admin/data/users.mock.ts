

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  userType: 'buyer' | 'individual_seller' | 'store_seller';
  city: string;
  pincode: string;
  verified: boolean;
  listingsCount: number;
  storesCount: number;
  reportsReceived: number;
  status: 'active' | 'suspended' | 'blocked';
  joinedDate: string;
  lastActive: string;
}

export const mockUsers: UserProfile[] = [
  {
    id: 'USR-001',
    name: 'Venkata Rao',
    email: 'contact@balajielectronics.demo',
    phone: '+91 98765 43210',
    userType: 'store_seller',
    city: 'Hyderabad',
    pincode: '500072',
    verified: true,
    listingsCount: 4,
    storesCount: 1,
    reportsReceived: 0,
    status: 'active',
    joinedDate: '2026-01-10T10:00:00Z',
    lastActive: '2026-07-11T20:15:00Z',
  },
  {
    id: 'USR-002',
    name: 'Priya Sharma',
    email: 'info@freshbasket.demo',
    phone: '+91 99887 76655',
    userType: 'store_seller',
    city: 'Bangalore',
    pincode: '560038',
    verified: true,
    listingsCount: 3,
    storesCount: 1,
    reportsReceived: 0,
    status: 'active',
    joinedDate: '2026-02-15T09:30:00Z',
    lastActive: '2026-07-11T21:40:00Z',
  },
  {
    id: 'USR-003',
    name: 'Rajesh Kothari',
    email: 'kotharifurniture@demo.com',
    phone: '+91 91234 56789',
    userType: 'store_seller',
    city: 'Pune',
    pincode: '411057',
    verified: false,
    listingsCount: 2,
    storesCount: 1,
    reportsReceived: 1,
    status: 'active',
    joinedDate: '2026-03-20T12:00:00Z',
    lastActive: '2026-07-11T19:00:00Z',
  },
  {
    id: 'USR-004',
    name: 'Rahul Bajaj',
    email: 'rahul.bajaj@mail.demo',
    phone: '+91 98111 22233',
    userType: 'individual_seller',
    city: 'Hyderabad',
    pincode: '500032',
    verified: true,
    listingsCount: 12,
    storesCount: 0,
    reportsReceived: 0,
    status: 'active',
    joinedDate: '2026-04-05T14:20:00Z',
    lastActive: '2026-07-11T18:30:00Z',
  },
  {
    id: 'USR-005',
    name: 'Karan Malhotra',
    email: 'karan.m@mail.demo',
    phone: '+91 98222 33344',
    userType: 'buyer',
    city: 'Mumbai',
    pincode: '400001',
    verified: false,
    listingsCount: 0,
    storesCount: 0,
    reportsReceived: 3,
    status: 'suspended',
    joinedDate: '2026-05-12T11:15:00Z',
    lastActive: '2026-07-09T16:00:00Z',
  },
];

// Generate 45 additional users dynamically to fulfill the 50 mock records requirement
const userCities = ['Hyderabad', 'Bangalore', 'Chennai', 'Mumbai', 'Pune'];
const names = ['Amit', 'Anjali', 'Vikram', 'Divya', 'Sandeep', 'Neha', 'Rohan', 'Sneha', 'Abhishek', 'Kirti'];
const lastNames = ['Sharma', 'Verma', 'Gupta', 'Kumar', 'Reddy', 'Patel', 'Sen', 'Nair', 'Singh', 'Joshi'];
const types: ('buyer' | 'individual_seller' | 'store_seller')[] = ['buyer', 'individual_seller', 'buyer', 'store_seller'];

for (let i = 6; i <= 50; i++) {
  const firstName = names[i % names.length];
  const lastName = lastNames[i % lastNames.length];
  const city = userCities[i % userCities.length];
  const type = types[i % types.length];
  const pin = city === 'Hyderabad' ? '500072' : city === 'Bangalore' ? '560038' : city === 'Chennai' ? '600040' : city === 'Pune' ? '411057' : '400001';
  const status = i % 15 === 0 ? 'suspended' : i % 25 === 0 ? 'blocked' : 'active';

  mockUsers.push({
    id: `USR-${String(i).padStart(3, '0')}`,
    name: `${firstName} ${lastName}`,
    email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@demo.com`,
    phone: `+91 95000 ${String(10000 + i).slice(1)}`,
    userType: type,
    city,
    pincode: pin,
    verified: i % 3 === 0,
    listingsCount: type === 'buyer' ? 0 : i % 5 + 1,
    storesCount: type === 'store_seller' ? 1 : 0,
    reportsReceived: i % 11 === 0 ? i % 3 : 0,
    status,
    joinedDate: new Date(Date.now() - i * 5 * 24 * 60 * 60 * 1000).toISOString(),
    lastActive: new Date(Date.now() - (i % 3) * 24 * 60 * 60 * 1000).toISOString(),
  });
}
export {};
