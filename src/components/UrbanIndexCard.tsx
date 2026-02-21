'use client';

import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Box from '@mui/material/Box';
import LocationCityIcon from '@mui/icons-material/LocationCity';
import HomeIcon from '@mui/icons-material/Home';
import NatureIcon from '@mui/icons-material/Nature';
import { UrbanIndexLabel } from '@/types';

interface UrbanIndexCardProps {
  label: UrbanIndexLabel;
  density: number;
}

const indexConfig: Record<UrbanIndexLabel, { color: string; icon: React.ReactNode; description: string }> = {
  Urban: {
    color: '#7c4dff',
    icon: <LocationCityIcon />,
    description: 'High density area with many amenities within walking distance',
  },
  Suburban: {
    color: '#00bcd4',
    icon: <HomeIcon />,
    description: 'Moderate density with a mix of residential and commercial areas',
  },
  Rural: {
    color: '#4caf50',
    icon: <NatureIcon />,
    description: 'Low density area with fewer nearby amenities',
  },
};

export default function UrbanIndexCard({ label, density }: UrbanIndexCardProps) {
  const config = indexConfig[label];

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
          Urban/Suburban Index
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 2 }}>
          <Chip
            icon={config.icon as React.ReactElement}
            label={label}
            sx={{
              bgcolor: config.color,
              color: 'white',
              fontWeight: 600,
              fontSize: '1rem',
              py: 2.5,
              px: 1,
              '& .MuiChip-icon': {
                color: 'white',
              },
            }}
          />
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          {config.description}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
          Amenity density: {density} per sq mile
        </Typography>
      </CardContent>
    </Card>
  );
}
