import { NextRequest, NextResponse } from 'next/server';

const MAPBOX_SEARCH_URL = 'https://api.mapbox.com/search/searchbox/v1/category';

const CATEGORY_IDS = [
  'restaurant',
  'cafe',
  'coffee_shop',
  'fast_food',
  'grocery',
  'supermarket',
  'park',
  'school',
  'bus_station',
  'train_station',
  'hospital',
  'pharmacy',
  'shopping_mall',
  'clothing_store',
  'movie_theater',
  'museum',
  'gym',
  'fitness_center',
];

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const lat = searchParams.get('lat');
  const lng = searchParams.get('lng');
  const radius = searchParams.get('radius') || '5000';

  if (!lat || !lng) {
    return NextResponse.json(
      { error: 'Parameters "lat" and "lng" are required' },
      { status: 400 }
    );
  }

  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
  if (!token) {
    return NextResponse.json(
      { error: 'Mapbox token not configured' },
      { status: 500 }
    );
  }

  try {
    const allFeatures: Record<string, unknown>[] = [];
    const seenIds = new Set<string>();

    const bbox = calculateBoundingBox(
      parseFloat(lat),
      parseFloat(lng),
      parseFloat(radius)
    );

    for (const category of CATEGORY_IDS) {
      try {
        const url = `${MAPBOX_SEARCH_URL}/${category}?access_token=${token}&proximity=${lng},${lat}&limit=25&bbox=${bbox}`;
        
        const response = await fetch(url);
        
        if (response.ok) {
          const data = await response.json();
          
          for (const feature of data.features || []) {
            const featureId = feature.properties?.mapbox_id || feature.id;
            if (!seenIds.has(featureId)) {
              seenIds.add(featureId);
              
              const coords = feature.geometry?.coordinates;
              if (coords) {
                const [featureLng, featureLat] = coords;
                const distance = calculateDistance(
                  parseFloat(lat),
                  parseFloat(lng),
                  featureLat,
                  featureLng
                );
                
                if (distance <= parseFloat(radius)) {
                  allFeatures.push({
                    id: featureId,
                    place_name: feature.properties?.full_address || feature.properties?.name,
                    text: feature.properties?.name,
                    center: coords,
                    properties: {
                      category: category,
                      maki: feature.properties?.maki_icon,
                      poi_category: feature.properties?.poi_category,
                    },
                    distance,
                    searchCategory: category,
                  });
                }
              }
            }
          }
        }
      } catch (categoryError) {
        console.error(`Error fetching category ${category}:`, categoryError);
      }
    }

    allFeatures.sort((a, b) => (a.distance as number) - (b.distance as number));

    return NextResponse.json({
      features: allFeatures,
      total: allFeatures.length,
    });
  } catch (error) {
    console.error('Amenities search error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch amenities' },
      { status: 500 }
    );
  }
}

function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3;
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

function calculateBoundingBox(
  lat: number,
  lng: number,
  radiusMeters: number
): string {
  const latDelta = (radiusMeters / 111320);
  const lngDelta = (radiusMeters / (111320 * Math.cos(lat * Math.PI / 180)));
  
  const minLng = lng - lngDelta;
  const minLat = lat - latDelta;
  const maxLng = lng + lngDelta;
  const maxLat = lat + latDelta;
  
  return `${minLng},${minLat},${maxLng},${maxLat}`;
}
