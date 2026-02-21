import {
  calculateWalkingScore,
  calculateDrivingScore,
  calculateUrbanIndex,
  calculateAllScores,
  getWalkingScoreLabel,
  getDrivingScoreLabel,
  getScoreColor,
} from '@/lib/scoring';
import { Amenity } from '@/types';

const createAmenity = (
  category: Amenity['category'],
  distance: number
): Amenity => ({
  id: `${category}-${distance}`,
  name: `Test ${category}`,
  category,
  coordinates: { latitude: 0, longitude: 0 },
  distance,
});

describe('Scoring Functions', () => {
  describe('calculateWalkingScore', () => {
    it('returns 0 for no amenities', () => {
      expect(calculateWalkingScore([])).toBe(0);
    });

    it('calculates score based on walking-relevant amenities within radius', () => {
      const amenities: Amenity[] = [
        createAmenity('restaurant', 200),
        createAmenity('cafe', 300),
        createAmenity('grocery', 400),
        createAmenity('park', 500),
      ];
      const score = calculateWalkingScore(amenities);
      expect(score).toBeGreaterThan(0);
      expect(score).toBeLessThanOrEqual(100);
    });

    it('ignores amenities outside walking radius (800m)', () => {
      const amenities: Amenity[] = [
        createAmenity('restaurant', 1000),
        createAmenity('cafe', 1200),
      ];
      const score = calculateWalkingScore(amenities);
      expect(score).toBe(0);
    });

    it('ignores driving-only categories', () => {
      const amenities: Amenity[] = [
        createAmenity('hospital', 200),
        createAmenity('shopping', 300),
      ];
      const score = calculateWalkingScore(amenities);
      expect(score).toBe(0);
    });

    it('caps score at 100', () => {
      const amenities: Amenity[] = Array(50)
        .fill(null)
        .map((_, i) => createAmenity('restaurant', 100 + i * 10));
      const score = calculateWalkingScore(amenities);
      expect(score).toBe(100);
    });
  });

  describe('calculateDrivingScore', () => {
    it('returns 0 for no amenities', () => {
      expect(calculateDrivingScore([])).toBe(0);
    });

    it('calculates score based on driving-relevant amenities', () => {
      const amenities: Amenity[] = [
        createAmenity('hospital', 2000),
        createAmenity('shopping', 3000),
        createAmenity('gym', 4000),
      ];
      const score = calculateDrivingScore(amenities);
      expect(score).toBeGreaterThan(0);
      expect(score).toBeLessThanOrEqual(100);
    });

    it('ignores amenities outside driving radius (5000m)', () => {
      const amenities: Amenity[] = [
        createAmenity('hospital', 6000),
        createAmenity('shopping', 7000),
      ];
      const score = calculateDrivingScore(amenities);
      expect(score).toBe(0);
    });
  });

  describe('calculateUrbanIndex', () => {
    it('returns Rural for low density', () => {
      const amenities: Amenity[] = [
        createAmenity('restaurant', 500),
        createAmenity('cafe', 600),
      ];
      const result = calculateUrbanIndex(amenities);
      expect(result.label).toBe('Rural');
    });

    it('returns Suburban for moderate density', () => {
      // 20 amenities within 800m radius should give moderate density
      const amenities: Amenity[] = Array(20)
        .fill(null)
        .map((_, i) => createAmenity('restaurant', 100 + i * 30));
      const result = calculateUrbanIndex(amenities);
      expect(['Suburban', 'Urban']).toContain(result.label);
    });

    it('returns Urban for high density', () => {
      const amenities: Amenity[] = Array(40)
        .fill(null)
        .map((_, i) => createAmenity('restaurant', 100 + i * 15));
      const result = calculateUrbanIndex(amenities);
      expect(result.label).toBe('Urban');
    });

    it('includes density value', () => {
      const amenities: Amenity[] = [createAmenity('restaurant', 500)];
      const result = calculateUrbanIndex(amenities);
      expect(typeof result.density).toBe('number');
      expect(result.density).toBeGreaterThanOrEqual(0);
    });
  });

  describe('calculateAllScores', () => {
    it('returns all score components', () => {
      const amenities: Amenity[] = [
        createAmenity('restaurant', 200),
        createAmenity('hospital', 2000),
      ];
      const scores = calculateAllScores(amenities);

      expect(scores).toHaveProperty('walkingScore');
      expect(scores).toHaveProperty('drivingScore');
      expect(scores).toHaveProperty('urbanIndex');
      expect(scores).toHaveProperty('amenityDensity');
    });
  });

  describe('getWalkingScoreLabel', () => {
    it('returns correct labels for walking score ranges', () => {
      expect(getWalkingScoreLabel(95)).toBe("Walker's Paradise");
      expect(getWalkingScoreLabel(75)).toBe('Very Walkable');
      expect(getWalkingScoreLabel(55)).toBe('Somewhat Walkable');
      expect(getWalkingScoreLabel(30)).toBe('Car-Dependent');
      expect(getWalkingScoreLabel(10)).toBe('Almost All Errands Require a Car');
    });
  });

  describe('getDrivingScoreLabel', () => {
    it('returns correct labels for driving score ranges', () => {
      expect(getDrivingScoreLabel(95)).toBe('Excellent Access');
      expect(getDrivingScoreLabel(75)).toBe('Very Good Access');
      expect(getDrivingScoreLabel(55)).toBe('Good Access');
      expect(getDrivingScoreLabel(30)).toBe('Limited Access');
      expect(getDrivingScoreLabel(10)).toBe('Poor Access');
    });
  });

  describe('getScoreColor', () => {
    it('returns colors for different score ranges', () => {
      const color95 = getScoreColor(95);
      const color75 = getScoreColor(75);
      const color55 = getScoreColor(55);
      const color30 = getScoreColor(30);
      const color10 = getScoreColor(10);

      expect(color95).toMatch(/^#[0-9a-f]{6}$/i);
      expect(color75).toMatch(/^#[0-9a-f]{6}$/i);
      expect(color55).toMatch(/^#[0-9a-f]{6}$/i);
      expect(color30).toMatch(/^#[0-9a-f]{6}$/i);
      expect(color10).toMatch(/^#[0-9a-f]{6}$/i);

      // Different ranges should have different colors
      expect(color95).not.toBe(color10);
    });
  });
});
