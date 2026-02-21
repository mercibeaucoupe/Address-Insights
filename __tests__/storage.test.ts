import {
  createSlug,
  decodeSlug,
  getSearchHistory,
  addToSearchHistory,
  clearSearchHistory,
} from '@/lib/storage';

const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: jest.fn((key: string) => store[key] || null),
    setItem: jest.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: jest.fn((key: string) => {
      delete store[key];
    }),
    clear: jest.fn(() => {
      store = {};
    }),
  };
})();

Object.defineProperty(window, 'localStorage', { value: localStorageMock });

describe('Storage Utilities', () => {
  beforeEach(() => {
    localStorageMock.clear();
    jest.clearAllMocks();
  });

  describe('createSlug', () => {
    it('converts address to URL-safe slug', () => {
      const slug = createSlug('123 Main Street, New York, NY');
      expect(slug).not.toContain(' ');
      expect(slug).toBe(encodeURIComponent('123-main-street,-new-york,-ny'));
    });

    it('handles special characters', () => {
      const slug = createSlug('Café & Bar, 5th Avenue');
      expect(slug).toBeDefined();
      expect(typeof slug).toBe('string');
    });
  });

  describe('decodeSlug', () => {
    it('decodes slug back to readable address', () => {
      const original = '123 Main Street';
      const slug = createSlug(original);
      const decoded = decodeSlug(slug);
      expect(decoded.toLowerCase()).toContain('main');
      expect(decoded.toLowerCase()).toContain('street');
    });
  });

  describe('getSearchHistory', () => {
    it('returns empty array when no history', () => {
      const history = getSearchHistory();
      expect(history).toEqual([]);
    });

    it('returns stored history', () => {
      const mockHistory = [
        {
          address: '123 Main St',
          coordinates: { latitude: 40.7, longitude: -74.0 },
          timestamp: Date.now(),
          slug: 'test-slug',
        },
      ];
      localStorageMock.setItem(
        'address-insights-history',
        JSON.stringify(mockHistory)
      );

      const history = getSearchHistory();
      expect(history).toHaveLength(1);
      expect(history[0].address).toBe('123 Main St');
    });
  });

  describe('addToSearchHistory', () => {
    it('adds new item to history', () => {
      const history = addToSearchHistory('123 Main St', {
        latitude: 40.7,
        longitude: -74.0,
      });

      expect(history).toHaveLength(1);
      expect(history[0].address).toBe('123 Main St');
    });

    it('moves duplicate to top', () => {
      addToSearchHistory('First Address', { latitude: 40.7, longitude: -74.0 });
      addToSearchHistory('Second Address', { latitude: 40.8, longitude: -74.1 });
      const history = addToSearchHistory('First Address', {
        latitude: 40.7,
        longitude: -74.0,
      });

      expect(history[0].address).toBe('First Address');
      expect(history).toHaveLength(2);
    });

    it('limits history to 10 items', () => {
      for (let i = 0; i < 15; i++) {
        addToSearchHistory(`Address ${i}`, {
          latitude: 40 + i * 0.1,
          longitude: -74,
        });
      }

      const history = getSearchHistory();
      expect(history.length).toBeLessThanOrEqual(10);
    });
  });

  describe('clearSearchHistory', () => {
    it('removes all history', () => {
      addToSearchHistory('Test Address', { latitude: 40.7, longitude: -74.0 });
      clearSearchHistory();

      const history = getSearchHistory();
      expect(history).toEqual([]);
    });
  });
});
