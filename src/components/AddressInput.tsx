'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import CircularProgress from '@mui/material/CircularProgress';
import SearchIcon from '@mui/icons-material/Search';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { MapboxFeature } from '@/types';
import { createSlug } from '@/lib/storage';

interface AddressOption {
  label: string;
  coordinates: [number, number];
  feature: MapboxFeature;
}

export default function AddressInput() {
  const router = useRouter();
  const [inputValue, setInputValue] = useState('');
  const [options, setOptions] = useState<AddressOption[]>([]);
  const [loading, setLoading] = useState(false);

  const searchAddresses = useCallback(async (query: string) => {
    if (query.length < 3) {
      setOptions([]);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`);
      const data = await response.json();

      if (data.features) {
        const newOptions: AddressOption[] = data.features.map((feature: MapboxFeature) => ({
          label: feature.place_name,
          coordinates: feature.center,
          feature,
        }));
        setOptions(newOptions);
      }
    } catch (error) {
      console.error('Search error:', error);
      setOptions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleInputChange = useCallback(
    (_event: React.SyntheticEvent, value: string) => {
      setInputValue(value);
      
      const timeoutId = setTimeout(() => {
        searchAddresses(value);
      }, 300);

      return () => clearTimeout(timeoutId);
    },
    [searchAddresses]
  );

  const handleSelect = useCallback(
    (_event: React.SyntheticEvent, value: string | AddressOption | null) => {
      if (value && typeof value !== 'string') {
        const slug = createSlug(value.label);
        router.push(`/address/${slug}?lat=${value.coordinates[1]}&lng=${value.coordinates[0]}`);
      }
    },
    [router]
  );

  return (
    <Autocomplete
      freeSolo
      options={options}
      getOptionLabel={(option) => (typeof option === 'string' ? option : option.label)}
      inputValue={inputValue}
      onInputChange={handleInputChange}
      onChange={handleSelect}
      loading={loading}
      filterOptions={(x) => x}
      renderInput={(params) => (
        <TextField
          {...params}
          placeholder="Enter an address to get insights..."
          variant="outlined"
          fullWidth
          InputProps={{
            ...params.InputProps,
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
            endAdornment: (
              <>
                {loading ? <CircularProgress color="inherit" size={20} /> : null}
                {params.InputProps.endAdornment}
              </>
            ),
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              fontSize: '1.1rem',
              py: 0.5,
            },
          }}
        />
      )}
      renderOption={(props, option) => {
        const { key, ...restProps } = props;
        return (
          <Box
            component="li"
            key={key}
            {...restProps}
            sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, py: 1.5 }}
          >
            <LocationOnIcon color="action" sx={{ mt: 0.3 }} />
            <Box>
              <Typography variant="body1">
                {option.label.split(',')[0]}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {option.label.split(',').slice(1).join(',')}
              </Typography>
            </Box>
          </Box>
        );
      }}
      noOptionsText={inputValue.length < 3 ? 'Type at least 3 characters...' : 'No addresses found'}
    />
  );
}
