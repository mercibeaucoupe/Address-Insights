'use client';

import { useState, useCallback, useMemo } from 'react';
import Map, { Marker, Popup, NavigationControl } from 'react-map-gl';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import { Amenity, Coordinates } from '@/types';
import { AMENITY_CATEGORY_COLORS, AMENITY_CATEGORY_ICONS, getMapboxToken } from '@/lib/mapbox';

interface MapViewProps {
  center: Coordinates;
  amenities: Amenity[];
}

export default function MapView({ center, amenities }: MapViewProps) {
  const [selectedAmenity, setSelectedAmenity] = useState<Amenity | null>(null);
  const [viewState, setViewState] = useState({
    longitude: center.longitude,
    latitude: center.latitude,
    zoom: 14,
  });

  const handleMarkerClick = useCallback((amenity: Amenity) => {
    setSelectedAmenity(amenity);
  }, []);

  const mapboxToken = useMemo(() => {
    try {
      return getMapboxToken();
    } catch {
      return null;
    }
  }, []);

  if (!mapboxToken) {
    return (
      <Paper
        sx={{
          height: 400,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'grey.100',
        }}
      >
        <Typography color="text.secondary">
          Map unavailable - Mapbox token not configured
        </Typography>
      </Paper>
    );
  }

  return (
    <Box sx={{ height: 400, borderRadius: 2, overflow: 'hidden' }}>
      <Map
        {...viewState}
        onMove={(evt) => setViewState(evt.viewState)}
        mapStyle="mapbox://styles/mapbox/streets-v12"
        mapboxAccessToken={mapboxToken}
        style={{ width: '100%', height: '100%' }}
      >
        <NavigationControl position="top-right" />

        {/* Center marker (the searched address) */}
        <Marker
          longitude={center.longitude}
          latitude={center.latitude}
          anchor="bottom"
        >
          <Box
            sx={{
              width: 24,
              height: 24,
              borderRadius: '50%',
              bgcolor: 'primary.main',
              border: '3px solid white',
              boxShadow: 2,
            }}
          />
        </Marker>

        {/* Amenity markers */}
        {amenities.map((amenity) => (
          <Marker
            key={amenity.id}
            longitude={amenity.coordinates.longitude}
            latitude={amenity.coordinates.latitude}
            anchor="center"
            onClick={(e) => {
              e.originalEvent.stopPropagation();
              handleMarkerClick(amenity);
            }}
          >
            <Box
              sx={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                bgcolor: AMENITY_CATEGORY_COLORS[amenity.category],
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '14px',
                cursor: 'pointer',
                border: '2px solid white',
                boxShadow: 1,
                transition: 'transform 0.2s',
                '&:hover': {
                  transform: 'scale(1.2)',
                },
              }}
            >
              {AMENITY_CATEGORY_ICONS[amenity.category]}
            </Box>
          </Marker>
        ))}

        {/* Popup for selected amenity */}
        {selectedAmenity && (
          <Popup
            longitude={selectedAmenity.coordinates.longitude}
            latitude={selectedAmenity.coordinates.latitude}
            anchor="bottom"
            onClose={() => setSelectedAmenity(null)}
            closeOnClick={false}
          >
            <Box sx={{ p: 1, minWidth: 150 }}>
              <Typography variant="subtitle2" fontWeight={600}>
                {selectedAmenity.name}
              </Typography>
              <Chip
                label={selectedAmenity.category}
                size="small"
                sx={{
                  mt: 0.5,
                  bgcolor: AMENITY_CATEGORY_COLORS[selectedAmenity.category],
                  color: 'white',
                  fontSize: '0.7rem',
                }}
              />
              <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 0.5 }}>
                {(selectedAmenity.distance / 1609.34).toFixed(1)} mi away
              </Typography>
            </Box>
          </Popup>
        )}
      </Map>
    </Box>
  );
}
