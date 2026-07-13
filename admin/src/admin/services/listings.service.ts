import type { ClassifiedListing, ListingStatus } from '../types/listing.types';
import { mockListings } from '../data/listings.mock';
import { loadAdminData, saveAdminData } from '../hooks/useAdminStorage';
import type { AdminUser } from '../types/admin.types';
import { auditService } from './audit.service';
import { notificationsService } from './notifications.service';

const LISTINGS_KEY = 'lk_admin_listings';

export const listingsService = {
  getListings: (): ClassifiedListing[] => {
    return loadAdminData<ClassifiedListing[]>(LISTINGS_KEY, mockListings);
  },

  getListingById: (id: string): ClassifiedListing | undefined => {
    const listings = listingsService.getListings();
    return listings.find((l) => l.id === id);
  },

  updateListingStatus: (
    id: string,
    status: ListingStatus,
    note: string,
    admin: AdminUser
  ): ClassifiedListing => {
    const listings = listingsService.getListings();
    const idx = listings.findIndex((l) => l.id === id);
    if (idx === -1) throw new Error(`Listing with ID ${id} not found`);

    const listing = listings[idx];
    const prevStatus = listing.status;

    const updated: ClassifiedListing = {
      ...listing,
      status,
      moderationNote: note || undefined,
    };

    listings[idx] = updated;
    saveAdminData(LISTINGS_KEY, listings);

    auditService.logAction(
      admin.id,
      admin.name,
      admin.role,
      `Update Listing Status: ${status}`,
      'listings',
      'listing',
      id,
      prevStatus,
      status
    );

    let notificationType: 'info' | 'success' | 'warning' | 'error' = 'info';
    if (status === 'Live') notificationType = 'success';
    if (status === 'Rejected') notificationType = 'error';
    if (status === 'Suspended') notificationType = 'error';

    notificationsService.addNotification(
      `Listing ${status}`,
      `Classified Listing "${listing.title}" status updated to ${status} by ${admin.name}. Reason: ${note || 'None specified'}`,
      notificationType
    );

    return updated;
  },

  toggleListingFeatured: (id: string, admin: AdminUser): ClassifiedListing => {
    const listings = listingsService.getListings();
    const idx = listings.findIndex((l) => l.id === id);
    if (idx === -1) throw new Error(`Listing with ID ${id} not found`);

    const listing = listings[idx];
    const prevFeatured = listing.featured;

    const updated: ClassifiedListing = {
      ...listing,
      featured: !prevFeatured,
    };

    listings[idx] = updated;
    saveAdminData(LISTINGS_KEY, listings);

    auditService.logAction(
      admin.id,
      admin.name,
      admin.role,
      `Toggle Listing Featured`,
      'listings',
      'listing',
      id,
      prevFeatured ? 'Featured' : 'Standard',
      (!prevFeatured) ? 'Featured' : 'Standard'
    );

    return updated;
  },
};
export {};
