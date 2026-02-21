import { SearchHistoryItem, Coordinates } from '@/types';

const STORAGE_KEY = 'address-insights-history';
const MAX_HISTORY_ITEMS = 10;

export function createSlug(address: string): string {
  return encodeURIComponent(address.toLowerCase().replace(/\s+/g, '-'));
}

export function decodeSlug(slug: string): string {
  return decodeURIComponent(slug).replace(/-/g, ' ');
}

export function getSearchHistory(): SearchHistoryItem[] {
  if (typeof window === 'undefined') return [];
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    return JSON.parse(stored) as SearchHistoryItem[];
  } catch {
    return [];
  }
}

export function addToSearchHistory(
  address: string,
  coordinates: Coordinates
): SearchHistoryItem[] {
  if (typeof window === 'undefined') return [];

  const history = getSearchHistory();
  const slug = createSlug(address);
  
  const existingIndex = history.findIndex((item) => item.slug === slug);
  if (existingIndex !== -1) {
    history.splice(existingIndex, 1);
  }

  const newItem: SearchHistoryItem = {
    address,
    coordinates,
    timestamp: Date.now(),
    slug,
  };

  const updatedHistory = [newItem, ...history].slice(0, MAX_HISTORY_ITEMS);

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedHistory));
  } catch {
    // localStorage might be full or disabled
  }

  return updatedHistory;
}

export function clearSearchHistory(): void {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore errors
  }
}
