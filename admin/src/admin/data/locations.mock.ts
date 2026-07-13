export interface CityMock {
  name: string;
  state: string;
  featured: boolean;
  active: boolean;
  storesCount: number;
  listingsCount: number;
}

export interface PincodeMock {
  pincode: string;
  cityName: string;
  state: string;
  active: boolean;
  storeCount: number;
  listingCount: number;
  featured: boolean;
  adDemand: 'High' | 'Medium' | 'Low';
}

export const mockCities: CityMock[] = [
  { name: 'Hyderabad', state: 'Telangana', featured: true, active: true, storesCount: 520, listingsCount: 840 },
  { name: 'Bangalore', state: 'Karnataka', featured: true, active: true, storesCount: 380, listingsCount: 650 },
  { name: 'Chennai', state: 'Tamil Nadu', featured: false, active: true, storesCount: 240, listingsCount: 420 },
  { name: 'Mumbai', state: 'Maharashtra', featured: false, active: true, storesCount: 180, listingsCount: 310 },
  { name: 'Pune', state: 'Maharashtra', featured: false, active: true, storesCount: 106, listingsCount: 230 },
];

export const mockPincodes: PincodeMock[] = [
  { pincode: '500072', cityName: 'Hyderabad', state: 'Telangana', active: true, storeCount: 12, listingCount: 45, featured: true, adDemand: 'High' },
  { pincode: '500085', cityName: 'Hyderabad', state: 'Telangana', active: true, storeCount: 8, listingCount: 32, featured: false, adDemand: 'Medium' },
  { pincode: '560038', cityName: 'Bangalore', state: 'Karnataka', active: true, storeCount: 15, listingCount: 54, featured: true, adDemand: 'High' },
  { pincode: '560008', cityName: 'Bangalore', state: 'Karnataka', active: true, storeCount: 5, listingCount: 24, featured: false, adDemand: 'Low' },
  { pincode: '600040', cityName: 'Chennai', state: 'Tamil Nadu', active: true, storeCount: 9, listingCount: 40, featured: false, adDemand: 'Medium' },
  { pincode: '411057', cityName: 'Pune', state: 'Maharashtra', active: true, storeCount: 6, listingCount: 21, featured: false, adDemand: 'Low' },
  { pincode: '400001', cityName: 'Mumbai', state: 'Maharashtra', active: true, storeCount: 11, listingCount: 38, featured: true, adDemand: 'High' },
];
