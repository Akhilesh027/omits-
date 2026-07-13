export type AdType =
  | 'Homepage Banner'
  | 'Category Banner'
  | 'Pincode Spotlight'
  | 'Sponsored Store Card'
  | 'Sponsored Product Card';

export type AdStatus =
  | 'Draft'
  | 'Pending Review'
  | 'Approved'
  | 'Active'
  | 'Paused'
  | 'Rejected'
  | 'Expired';

export type PaymentStatus = 'Pending' | 'Successful' | 'Failed' | 'Refunded';

export interface BoostPlan {
  id: string;
  name: string;
  durationDays: number;
  price: number;
  targetCategory: string;
  active: boolean;
}

export interface BoostCampaign {
  id: string;
  sellerId: string;
  sellerName: string;
  listingId: string;
  listingTitle: string;
  planId: string;
  planName: string;
  amount: number;
  startDate: string;
  endDate: string;
  impressions: number;
  clicks: number;
  status: 'Pending Payment' | 'Active' | 'Paused' | 'Expired' | 'Refunded';
}

export interface AdvertisementCampaign {
  id: string;
  campaignName: string;
  advertiserName: string;
  adType: AdType;
  desktopCreative: string;
  mobileCreative: string;
  destinationLink: string;
  targetCity: string;
  targetPincode: string;
  startDate: string;
  endDate: string;
  budget: number;
  status: AdStatus;
  impressions: number;
  clicks: number;
}

export interface PromotionPayment {
  id: string;
  payerName: string;
  payerEmail: string;
  promotionType: 'Listing Boost' | 'Banner Advertisement' | 'Featured Store';
  amount: number;
  tax: number;
  total: number;
  paymentMethod: string;
  status: PaymentStatus;
  createdAt: string;
  invoiceNumber: string;
}
