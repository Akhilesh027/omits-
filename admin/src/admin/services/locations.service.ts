import type { CityMock, PincodeMock } from '../data/locations.mock';
import { mockCities, mockPincodes } from '../data/locations.mock';
import { loadAdminData, saveAdminData } from '../hooks/useAdminStorage';
import type { AdminUser } from '../types/admin.types';
import { auditService } from './audit.service';

const CITIES_KEY = 'lk_admin_cities';
const PINCODES_KEY = 'lk_admin_pincodes';

export const locationsService = {
  getCities: (): CityMock[] => {
    return loadAdminData<CityMock[]>(CITIES_KEY, mockCities);
  },

  getPincodes: (): PincodeMock[] => {
    return loadAdminData<PincodeMock[]>(PINCODES_KEY, mockPincodes);
  },

  toggleCityActive: (cityName: string, admin: AdminUser): CityMock => {
    const cities = locationsService.getCities();
    const idx = cities.findIndex((c) => c.name === cityName);
    if (idx === -1) throw new Error(`City ${cityName} not found`);

    const city = cities[idx];
    const prevVal = city.active;

    const updated: CityMock = {
      ...city,
      active: !prevVal,
    };

    cities[idx] = updated;
    saveAdminData(CITIES_KEY, cities);

    auditService.logAction(
      admin.id,
      admin.name,
      admin.role,
      `Toggle City Active Status`,
      'locations',
      'city',
      cityName,
      prevVal ? 'Active' : 'Inactive',
      (!prevVal) ? 'Active' : 'Inactive'
    );

    return updated;
  },

  toggleCityFeatured: (cityName: string, admin: AdminUser): CityMock => {
    const cities = locationsService.getCities();
    const idx = cities.findIndex((c) => c.name === cityName);
    if (idx === -1) throw new Error(`City ${cityName} not found`);

    const city = cities[idx];
    const prevVal = city.featured;

    const updated: CityMock = {
      ...city,
      featured: !prevVal,
    };

    cities[idx] = updated;
    saveAdminData(CITIES_KEY, cities);

    auditService.logAction(
      admin.id,
      admin.name,
      admin.role,
      `Toggle City Featured Status`,
      'locations',
      'city',
      cityName,
      prevVal ? 'Featured' : 'Standard',
      (!prevVal) ? 'Featured' : 'Standard'
    );

    return updated;
  },

  togglePincodeActive: (pin: string, admin: AdminUser): PincodeMock => {
    const pincodes = locationsService.getPincodes();
    const idx = pincodes.findIndex((p) => p.pincode === pin);
    if (idx === -1) throw new Error(`Pincode ${pin} not found`);

    const pincode = pincodes[idx];
    const prevVal = pincode.active;

    const updated: PincodeMock = {
      ...pincode,
      active: !prevVal,
    };

    pincodes[idx] = updated;
    saveAdminData(PINCODES_KEY, pincodes);

    auditService.logAction(
      admin.id,
      admin.name,
      admin.role,
      `Toggle Pincode Active Status`,
      'locations',
      'pincode',
      pin,
      prevVal ? 'Active' : 'Inactive',
      (!prevVal) ? 'Active' : 'Inactive'
    );

    return updated;
  },
};
export {};
