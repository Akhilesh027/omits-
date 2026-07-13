export type StoreStatus =
  | 'Draft'
  | 'Submitted'
  | 'Under Review'
  | 'Changes Requested'
  | 'Approved'
  | 'Rejected'
  | 'Suspended'
  | 'Closed'
  | 'Archived';

export interface StoreProduct {
  id: string;
  title: string;
  price: number;
  image: string;
  stock: number;
  status: 'Draft' | 'Pending' | 'Approved' | 'Rejected';
}

export interface StoreVerificationDocs {
  ownerIdDoc: string;
  businessProof: string;
  addressProof: string;
  gstNumber?: string;
  storefrontPhoto: string;
}

export interface StoreDetails {
  id: string;
  name: string;
  ownerName: string;
  category: string;
  businessType: string;
  phone: string;
  whatsapp: string;
  email: string;
  description: string;
  address: string;
  city: string;
  primaryPincode: string;
  servicePincodes: string[];
  logo: string;
  coverImage: string;
  templateColor: string;
  productsCount: number;
  products: StoreProduct[];
  verificationDocs: StoreVerificationDocs;
  featured: boolean;
  status: StoreStatus;
  submittedAt: string;
  verificationNotes?: string;
  verified?: boolean;
}
