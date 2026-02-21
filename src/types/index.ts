export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Address {
  formatted: string;
  coordinates: Coordinates;
  placeId?: string;
}

export interface Amenity {
  id: string;
  name: string;
  category: AmenityCategory;
  coordinates: Coordinates;
  distance: number; // in meters
}

export type AmenityCategory =
  | 'restaurant'
  | 'cafe'
  | 'grocery'
  | 'park'
  | 'school'
  | 'transit'
  | 'hospital'
  | 'shopping'
  | 'entertainment'
  | 'gym'
  | 'other';

export interface Scores {
  walkingScore: number; // 0-100
  drivingScore: number; // 0-100
  urbanIndex: UrbanIndexLabel;
  amenityDensity: number; // amenities per square mile
}

export type UrbanIndexLabel = 'Urban' | 'Suburban' | 'Rural';

export interface SearchHistoryItem {
  address: string;
  coordinates: Coordinates;
  timestamp: number;
  slug: string;
}

export interface InsightsData {
  address: Address;
  scores: Scores;
  walkingAmenities: Amenity[];
  drivingAmenities: Amenity[];
}

export interface MapboxFeature {
  id: string;
  place_name: string;
  center: [number, number]; // [lng, lat]
  properties: {
    category?: string;
    maki?: string;
  };
  text?: string;
}

export interface MapboxGeocodingResponse {
  features: MapboxFeature[];
}
