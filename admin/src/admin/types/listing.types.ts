export type ListingStatus =
  | 'Draft'
  | 'Pending Review'
  | 'Approved'
  | 'Live'
  | 'Rejected'
  | 'Reported'
  | 'Sold'
  | 'Expired'
  | 'Suspended'
  | 'Deleted';

export interface ClassifiedListing {
  id: string;
  title: string;
  sellerId: string;
  sellerName: string;
  category: string;
  price: number;
  condition: 'New' | 'Used - Like New' | 'Used - Good' | 'Used - Fair';
  city: string;
  pincode: string;
  status: ListingStatus;
  views: number;
  reportsCount: number;
  featured: boolean;
  images: string[];
  description: string;
  createdAt: string;
  moderationNote?: string;
}
