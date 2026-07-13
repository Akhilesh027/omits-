export type ReportStatus = 'Open' | 'Under Review' | 'Resolved' | 'Rejected' | 'Escalated';
export type TicketStatus = 'Open' | 'In Progress' | 'Waiting for Customer' | 'Resolved' | 'Closed';

export interface UserReport {
  id: string;
  reporterName: string;
  reportedEntityId: string;
  reportedEntityType: 'listing' | 'store' | 'user';
  reportedEntityName: string;
  reason: string;
  description: string;
  evidenceImage?: string;
  status: ReportStatus;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  customerName: string;
  customerEmail: string;
  category: 'Login Issue' | 'Payment Issue' | 'Store Suspension' | 'Fraud Concern' | 'General';
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  status: TicketStatus;
  description: string;
  createdAt: string;
  assignedTo?: string;
}

export interface BuyerEnquiry {
  id: string;
  buyerName: string;
  buyerPhone: string;
  sellerName: string;
  storeName?: string;
  productName: string;
  channel: 'Website lead' | 'WhatsApp click' | 'Phone click' | 'Chat';
  message: string;
  status: 'New' | 'Opened' | 'Responded' | 'Converted' | 'Closed';
  createdAt: string;
}
