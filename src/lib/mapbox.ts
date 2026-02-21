import { Amenity, AmenityCategory, Coordinates, MapboxFeature } from '@/types';

export function getMapboxToken(): string {
  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
  if (!token) {
    throw new Error('NEXT_PUBLIC_MAPBOX_TOKEN is not configured');
  }
  return token;
}

export function mapboxCategoryToAmenityCategory(
  category: string | undefined,
  maki: string | undefined
): AmenityCategory {
  const categoryLower = (category || '').toLowerCase();
  const makiLower = (maki || '').toLowerCase();
  const combined = `${categoryLower} ${makiLower}`;

  if (combined.includes('restaurant') || combined.includes('food') || combined.includes('fast_food')) return 'restaurant';
  if (combined.includes('cafe') || combined.includes('coffee')) return 'cafe';
  if (combined.includes('grocery') || combined.includes('supermarket')) return 'grocery';
  if (combined.includes('park') || combined.includes('garden')) return 'park';
  if (combined.includes('school') || combined.includes('education')) return 'school';
  if (combined.includes('transit') || combined.includes('bus') || combined.includes('rail') || combined.includes('subway') || combined.includes('train') || combined.includes('station')) return 'transit';
  if (combined.includes('hospital') || combined.includes('clinic') || combined.includes('medical') || combined.includes('pharmacy')) return 'hospital';
  if (combined.includes('shop') || combined.includes('mall') || combined.includes('store') || combined.includes('clothing')) return 'shopping';
  if (combined.includes('entertainment') || combined.includes('cinema') || combined.includes('theater') || combined.includes('museum') || combined.includes('movie')) return 'entertainment';
  if (combined.includes('gym') || combined.includes('fitness') || combined.includes('sport')) return 'gym';

  return 'other';
}

export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

export function mapboxFeatureToAmenity(
  feature: MapboxFeature,
  originCoords: Coordinates
): Amenity {
  const [lng, lat] = feature.center;
  const distance = calculateDistance(
    originCoords.latitude,
    originCoords.longitude,
    lat,
    lng
  );

  return {
    id: feature.id,
    name: feature.text || feature.place_name.split(',')[0],
    category: mapboxCategoryToAmenityCategory(
      feature.properties?.category,
      feature.properties?.maki
    ),
    coordinates: {
      latitude: lat,
      longitude: lng,
    },
    distance,
  };
}

export const AMENITY_CATEGORY_COLORS: Record<AmenityCategory, string> = {
  restaurant: '#FF5722',
  cafe: '#795548',
  grocery: '#4CAF50',
  park: '#8BC34A',
  school: '#2196F3',
  transit: '#9C27B0',
  hospital: '#F44336',
  shopping: '#E91E63',
  entertainment: '#FF9800',
  gym: '#00BCD4',
  other: '#9E9E9E',
};

export const AMENITY_CATEGORY_ICONS: Record<AmenityCategory, string> = {
  restaurant: '🍽️',
  cafe: '☕',
  grocery: '🛒',
  park: '🌳',
  school: '🏫',
  transit: '🚇',
  hospital: '🏥',
  shopping: '🛍️',
  entertainment: '🎭',
  gym: '💪',
  other: '📍',
};
