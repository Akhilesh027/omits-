import { useCallback } from 'react';

const CURRENT_VERSION = 1;

export interface StorageEnvelope<T> {
  version: number;
  updatedAt: string;
  data: T;
}

export function loadAdminData<T>(key: string, fallbackData: T): T {
  try {
    const item = localStorage.getItem(key);
    if (!item) {
      // Seed initial data with envelope
      saveAdminData(key, fallbackData);
      return fallbackData;
    }
    const envelope = JSON.parse(item) as StorageEnvelope<T>;
    // Here we can handle migrations if version changes
    if (envelope.version !== CURRENT_VERSION) {
      console.warn(`Version mismatch for ${key}. Expected ${CURRENT_VERSION}, got ${envelope.version}. Resetting data.`);
      saveAdminData(key, fallbackData);
      return fallbackData;
    }
    return envelope.data;
  } catch (error) {
    console.error(`Error loading key "${key}" from localStorage:`, error);
    return fallbackData;
  }
}

export function saveAdminData<T>(key: string, data: T): void {
  try {
    const envelope: StorageEnvelope<T> = {
      version: CURRENT_VERSION,
      updatedAt: new Date().toISOString(),
      data,
    };
    localStorage.setItem(key, JSON.stringify(envelope));
  } catch (error) {
    console.error(`Error saving key "${key}" to localStorage:`, error);
  }
}

export function useAdminStorage() {
  const load = useCallback(<T>(key: string, fallback: T): T => {
    return loadAdminData(key, fallback);
  }, []);

  const save = useCallback(<T>(key: string, data: T): void => {
    saveAdminData(key, data);
  }, []);

  const resetAll = useCallback((seeds: Record<string, any>) => {
    Object.entries(seeds).forEach(([key, val]) => {
      saveAdminData(key, val);
    });
  }, []);

  return { load, save, resetAll };
}
