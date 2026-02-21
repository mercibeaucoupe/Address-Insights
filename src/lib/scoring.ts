import { Amenity, AmenityCategory, Scores, UrbanIndexLabel } from '@/types';

const WALKING_RADIUS_METERS = 800; // ~0.5 miles
const DRIVING_RADIUS_METERS = 5000; // ~3 miles

const WALKING_CATEGORIES: AmenityCategory[] = [
  'restaurant',
  'cafe',
  'grocery',
  'park',
  'school',
  'transit',
];

const DRIVING_CATEGORIES: AmenityCategory[] = [
  'hospital',
  'shopping',
  'entertainment',
  'gym',
];

const CATEGORY_WEIGHTS: Record<AmenityCategory, number> = {
  restaurant: 1,
  cafe: 1,
  grocery: 2,
  park: 1.5,
  school: 1.5,
  transit: 2,
  hospital: 2,
  shopping: 1,
  entertainment: 1,
  gym: 1,
  other: 0.5,
};

export function calculateWalkingScore(amenities: Amenity[]): number {
  const walkingAmenities = amenities.filter(
    (a) => a.distance <= WALKING_RADIUS_METERS && WALKING_CATEGORIES.includes(a.category)
  );

  let weightedCount = 0;
  for (const amenity of walkingAmenities) {
    const weight = CATEGORY_WEIGHTS[amenity.category] || 1;
    const distanceFactor = 1 - amenity.distance / WALKING_RADIUS_METERS;
    weightedCount += weight * (0.5 + 0.5 * distanceFactor);
  }

  return Math.min(100, Math.round(weightedCount * 5));
}

export function calculateDrivingScore(amenities: Amenity[]): number {
  const drivingAmenities = amenities.filter(
    (a) => a.distance <= DRIVING_RADIUS_METERS && DRIVING_CATEGORIES.includes(a.category)
  );

  let weightedCount = 0;
  for (const amenity of drivingAmenities) {
    const weight = CATEGORY_WEIGHTS[amenity.category] || 1;
    weightedCount += weight;
  }

  return Math.min(100, Math.round(weightedCount * 2));
}

export function calculateUrbanIndex(amenities: Amenity[]): {
  label: UrbanIndexLabel;
  density: number;
} {
  const walkingAreaSqMiles = Math.PI * Math.pow(WALKING_RADIUS_METERS / 1609.34, 2);
  const amenitiesInWalkingRadius = amenities.filter(
    (a) => a.distance <= WALKING_RADIUS_METERS
  ).length;
  
  const density = amenitiesInWalkingRadius / walkingAreaSqMiles;

  let label: UrbanIndexLabel;
  if (density > 50) {
    label = 'Urban';
  } else if (density >= 15) {
    label = 'Suburban';
  } else {
    label = 'Rural';
  }

  return { label, density: Math.round(density * 10) / 10 };
}

export function calculateAllScores(amenities: Amenity[]): Scores {
  const walkingScore = calculateWalkingScore(amenities);
  const drivingScore = calculateDrivingScore(amenities);
  const { label: urbanIndex, density: amenityDensity } = calculateUrbanIndex(amenities);

  return {
    walkingScore,
    drivingScore,
    urbanIndex,
    amenityDensity,
  };
}

export function getWalkingScoreLabel(score: number): string {
  if (score >= 90) return "Walker's Paradise";
  if (score >= 70) return 'Very Walkable';
  if (score >= 50) return 'Somewhat Walkable';
  if (score >= 25) return 'Car-Dependent';
  return 'Almost All Errands Require a Car';
}

export function getDrivingScoreLabel(score: number): string {
  if (score >= 90) return 'Excellent Access';
  if (score >= 70) return 'Very Good Access';
  if (score >= 50) return 'Good Access';
  if (score >= 25) return 'Limited Access';
  return 'Poor Access';
}

export function getScoreColor(score: number): string {
  if (score >= 90) return '#4caf50';
  if (score >= 70) return '#8bc34a';
  if (score >= 50) return '#ffc107';
  if (score >= 25) return '#ff9800';
  return '#f44336';
}

export { WALKING_RADIUS_METERS, DRIVING_RADIUS_METERS };
