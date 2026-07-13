export interface DashboardStats {
  totalUsers: number;
  activeSellers: number;
  totalStores: number;
  pendingStores: number;
  activeListings: number;
  storeProducts: number;
  openReports: number;
  activeBoosts: number;
  activeAdvertisements: number;
  revenueToday: number;
  revenueThisMonth: number;
}

export const mockDashboardStats: DashboardStats = {
  totalUsers: 12486,
  activeSellers: 4238,
  totalStores: 1426,
  pendingStores: 37,
  activeListings: 28950,
  storeProducts: 16840,
  openReports: 46,
  activeBoosts: 312,
  activeAdvertisements: 28,
  revenueToday: 18450,
  revenueThisMonth: 482600,
};

export const mockUserGrowth = [
  { month: 'Jan', buyers: 8200, sellers: 2900 },
  { month: 'Feb', buyers: 9100, sellers: 3100 },
  { month: 'Mar', buyers: 10200, sellers: 3400 },
  { month: 'Apr', buyers: 11000, sellers: 3700 },
  { month: 'May', buyers: 11800, sellers: 3950 },
  { month: 'Jun', buyers: 12486, sellers: 4238 },
];

export const mockStoreGrowth = [
  { month: 'Jan', stores: 950 },
  { month: 'Feb', stores: 1040 },
  { month: 'Mar', stores: 1150 },
  { month: 'Apr', stores: 1220 },
  { month: 'May', stores: 1340 },
  { month: 'Jun', stores: 1426 },
];

export const mockRevenueTrends = [
  { month: 'Jan', boosts: 120000, ads: 150000 },
  { month: 'Feb', boosts: 135000, ads: 162000 },
  { month: 'Mar', boosts: 145000, ads: 180000 },
  { month: 'Apr', boosts: 160000, ads: 195000 },
  { month: 'May', boosts: 185000, ads: 220000 },
  { month: 'Jun', boosts: 212600, ads: 270000 }, // sum matches ₹4,82,600
];

export const mockStoresByCity = [
  { city: 'Hyderabad', count: 520 },
  { city: 'Bangalore', count: 380 },
  { city: 'Chennai', count: 240 },
  { city: 'Mumbai', count: 180 },
  { city: 'Pune', count: 106 },
];

export const mockListingsByCategory = [
  { name: 'Electronics', value: 35 },
  { name: 'Fashion', value: 20 },
  { name: 'Home & Kitchen', value: 15 },
  { name: 'Automobiles', value: 12 },
  { name: 'Real Estate', value: 10 },
  { name: 'Others', value: 8 },
];

export const mockRevenueByPromotionType = [
  { name: 'Product Boosts', value: 212600 },
  { name: 'Banner Ads', value: 180000 },
  { name: 'Featured Stores', value: 90000 },
];
