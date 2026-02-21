'use client';

import { useState, useMemo } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Chip from '@mui/material/Chip';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Paper from '@mui/material/Paper';
import { Amenity, AmenityCategory } from '@/types';
import { AMENITY_CATEGORY_COLORS, AMENITY_CATEGORY_ICONS } from '@/lib/mapbox';

interface AmenityListProps {
  amenities: Amenity[];
}

const ALL_CATEGORIES: AmenityCategory[] = [
  'restaurant',
  'cafe',
  'grocery',
  'park',
  'school',
  'transit',
  'hospital',
  'shopping',
  'entertainment',
  'gym',
];

export default function AmenityList({ amenities }: AmenityListProps) {
  const [selectedCategories, setSelectedCategories] = useState<AmenityCategory[]>([]);

  const handleCategoryChange = (
    _event: React.MouseEvent<HTMLElement>,
    newCategories: AmenityCategory[]
  ) => {
    setSelectedCategories(newCategories);
  };

  const filteredAmenities = useMemo(() => {
    if (selectedCategories.length === 0) {
      return amenities;
    }
    return amenities.filter((a) => selectedCategories.includes(a.category));
  }, [amenities, selectedCategories]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const amenity of amenities) {
      counts[amenity.category] = (counts[amenity.category] || 0) + 1;
    }
    return counts;
  }, [amenities]);

  const formatDistance = (meters: number): string => {
    const miles = meters / 1609.34;
    if (miles < 0.1) {
      return `${Math.round(meters * 3.281)} ft`;
    }
    return `${miles.toFixed(1)} mi`;
  };

  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="h6" gutterBottom>
        Nearby Amenities ({amenities.length})
      </Typography>

      <Box sx={{ mb: 2, display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
        <ToggleButtonGroup
          value={selectedCategories}
          onChange={handleCategoryChange}
          size="small"
          sx={{ flexWrap: 'wrap', gap: 0.5 }}
        >
          {ALL_CATEGORIES.filter((cat) => categoryCounts[cat] > 0).map((category) => (
            <ToggleButton
              key={category}
              value={category}
              sx={{
                borderRadius: '16px !important',
                border: '1px solid',
                borderColor: 'divider',
                px: 1.5,
                py: 0.5,
                textTransform: 'capitalize',
                '&.Mui-selected': {
                  bgcolor: AMENITY_CATEGORY_COLORS[category],
                  color: 'white',
                  '&:hover': {
                    bgcolor: AMENITY_CATEGORY_COLORS[category],
                  },
                },
              }}
            >
              <span style={{ marginRight: 4 }}>{AMENITY_CATEGORY_ICONS[category]}</span>
              {category} ({categoryCounts[category]})
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Box>

      <List sx={{ maxHeight: 300, overflow: 'auto' }}>
        {filteredAmenities.slice(0, 50).map((amenity) => (
          <ListItem
            key={amenity.id}
            sx={{
              borderRadius: 1,
              mb: 0.5,
              '&:hover': { bgcolor: 'action.hover' },
            }}
          >
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                bgcolor: AMENITY_CATEGORY_COLORS[amenity.category],
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mr: 2,
                fontSize: '16px',
              }}
            >
              {AMENITY_CATEGORY_ICONS[amenity.category]}
            </Box>
            <ListItemText
              primary={amenity.name}
              secondary={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                  <Chip
                    label={amenity.category}
                    size="small"
                    sx={{
                      height: 20,
                      fontSize: '0.7rem',
                      textTransform: 'capitalize',
                    }}
                  />
                  <Typography variant="caption" color="text.secondary">
                    {formatDistance(amenity.distance)}
                  </Typography>
                </Box>
              }
            />
          </ListItem>
        ))}
      </List>

      {filteredAmenities.length > 50 && (
        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
          Showing 50 of {filteredAmenities.length} amenities
        </Typography>
      )}
    </Paper>
  );
}
