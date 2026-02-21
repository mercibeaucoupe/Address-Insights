'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import IconButton from '@mui/material/IconButton';
import Snackbar from '@mui/material/Snackbar';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ShareIcon from '@mui/icons-material/Share';
import DirectionsWalkIcon from '@mui/icons-material/DirectionsWalk';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import ScoreCard from '@/components/ScoreCard';
import UrbanIndexCard from '@/components/UrbanIndexCard';
import MapView from '@/components/MapView';
import AmenityList from '@/components/AmenityList';
import { Amenity, Scores, Coordinates } from '@/types';
import { calculateAllScores } from '@/lib/scoring';
import { mapboxCategoryToAmenityCategory, calculateDistance } from '@/lib/mapbox';
import { decodeSlug, addToSearchHistory } from '@/lib/storage';

interface AmenityFeature {
  id: string;
  place_name: string;
  text?: string;
  center: [number, number];
  properties?: {
    category?: string;
    maki?: string;
  };
  distance: number;
  searchCategory?: string;
}

export default function InsightsPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const slug = params.slug as string;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [scores, setScores] = useState<Scores | null>(null);
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const [address, setAddress] = useState<string>('');
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  const fetchData = useCallback(async () => {
    const lat = searchParams.get('lat');
    const lng = searchParams.get('lng');

    if (!lat || !lng) {
      setError('Missing coordinates. Please search for an address from the home page.');
      setLoading(false);
      return;
    }

    const coords: Coordinates = {
      latitude: parseFloat(lat),
      longitude: parseFloat(lng),
    };
    setCoordinates(coords);

    const decodedAddress = decodeSlug(slug);
    setAddress(decodedAddress);

    addToSearchHistory(decodedAddress, coords);

    try {
      const response = await fetch(
        `/api/amenities?lat=${lat}&lng=${lng}&radius=5000`
      );

      if (!response.ok) {
        throw new Error('Failed to fetch amenities');
      }

      const data = await response.json();

      const mappedAmenities: Amenity[] = (data.features || []).map(
        (feature: AmenityFeature) => {
          const [featureLng, featureLat] = feature.center;
          return {
            id: feature.id,
            name: feature.text || feature.place_name.split(',')[0],
            category: mapboxCategoryToAmenityCategory(
              feature.searchCategory || feature.properties?.category,
              feature.properties?.maki
            ),
            coordinates: {
              latitude: featureLat,
              longitude: featureLng,
            },
            distance: feature.distance || calculateDistance(
              coords.latitude,
              coords.longitude,
              featureLat,
              featureLng
            ),
          };
        }
      );

      setAmenities(mappedAmenities);

      const calculatedScores = calculateAllScores(mappedAmenities);
      setScores(calculatedScores);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load insights. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [searchParams, slug]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleShare = async () => {
    const url = window.location.href;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Address Insights - ${address}`,
          text: `Check out the walkability and amenities for ${address}`,
          url,
        });
      } catch {
        // User cancelled or share failed
      }
    } else {
      await navigator.clipboard.writeText(url);
      setSnackbarOpen(true);
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'background.default',
        }}
      >
        <Box sx={{ textAlign: 'center' }}>
          <CircularProgress size={60} />
          <Typography variant="h6" sx={{ mt: 2 }}>
            Loading insights...
          </Typography>
        </Box>
      </Box>
    );
  }

  if (error) {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Button component={Link} href="/" startIcon={<ArrowBackIcon />}>
          Back to Home
        </Button>
      </Container>
    );
  }

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', pb: 4 }}>
      {/* Header */}
      <Paper
        sx={{
          bgcolor: 'background.paper',
          borderBottom: '1px solid',
          borderColor: 'divider',
          py: 3,
          mb: 4,
        }}
        elevation={0}
      >
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <IconButton
                component={Link}
                href="/"
                sx={{ color: 'primary.main' }}
              >
                <ArrowBackIcon />
              </IconButton>
              <Box>
                <Typography variant="h5" fontWeight={700} color="primary.main">
                  Address Insights
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                  <LocationOnIcon fontSize="small" color="action" />
                  <Typography variant="body1" color="text.secondary">
                    {address}
                  </Typography>
                </Box>
              </Box>
            </Box>
            <Button
              variant="contained"
              startIcon={<ShareIcon />}
              onClick={handleShare}
            >
              Share
            </Button>
          </Box>
        </Container>
      </Paper>

      <Container maxWidth="lg">
        {/* Score Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid size={{ xs: 12, md: 4 }}>
            {scores && (
              <ScoreCard
                title="Walking Score"
                score={scores.walkingScore}
                description="Based on nearby amenities within 0.5 miles"
                icon={<DirectionsWalkIcon color="action" />}
                scoreType="walking"
              />
            )}
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            {scores && (
              <ScoreCard
                title="Driving Score"
                score={scores.drivingScore}
                description="Access to services within 3 miles"
                icon={<DirectionsCarIcon color="action" />}
                scoreType="driving"
              />
            )}
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            {scores && (
              <UrbanIndexCard
                label={scores.urbanIndex}
                density={scores.amenityDensity}
              />
            )}
          </Grid>
        </Grid>

        {/* Map */}
        <Paper sx={{ mb: 4, overflow: 'hidden' }}>
          <Typography variant="h6" sx={{ p: 2, pb: 0 }}>
            Nearby Amenities Map
          </Typography>
          {coordinates && (
            <Box sx={{ p: 2 }}>
              <MapView center={coordinates} amenities={amenities.slice(0, 100)} />
            </Box>
          )}
        </Paper>

        {/* Amenity List */}
        <AmenityList amenities={amenities} />
      </Container>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={() => setSnackbarOpen(false)}
        message="Link copied to clipboard!"
      />
    </Box>
  );
}
