'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import HistoryIcon from '@mui/icons-material/History';
import DeleteIcon from '@mui/icons-material/Delete';
import { SearchHistoryItem } from '@/types';
import { getSearchHistory, clearSearchHistory } from '@/lib/storage';

export default function SearchHistory() {
  const router = useRouter();
  const [history, setHistory] = useState<SearchHistoryItem[]>([]);

  useEffect(() => {
    setHistory(getSearchHistory());
  }, []);

  const handleClick = (item: SearchHistoryItem) => {
    router.push(
      `/address/${item.slug}?lat=${item.coordinates.latitude}&lng=${item.coordinates.longitude}`
    );
  };

  const handleClear = () => {
    clearSearchHistory();
    setHistory([]);
  };

  if (history.length === 0) {
    return null;
  }

  const formatTimeAgo = (timestamp: number): string => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
    return `${Math.floor(seconds / 86400)} days ago`;
  };

  return (
    <Paper elevation={0} sx={{ mt: 4, bgcolor: 'transparent' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Typography variant="h6" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <HistoryIcon fontSize="small" />
          Recent Searches
        </Typography>
        <IconButton size="small" onClick={handleClear} title="Clear history">
          <DeleteIcon fontSize="small" />
        </IconButton>
      </Box>
      <List disablePadding>
        {history.slice(0, 5).map((item) => (
          <ListItem key={item.slug} disablePadding>
            <ListItemButton
              onClick={() => handleClick(item)}
              sx={{ borderRadius: 2, mb: 0.5 }}
            >
              <ListItemIcon sx={{ minWidth: 40 }}>
                <HistoryIcon color="action" fontSize="small" />
              </ListItemIcon>
              <ListItemText
                primary={item.address.split(',')[0]}
                secondary={formatTimeAgo(item.timestamp)}
                primaryTypographyProps={{ noWrap: true }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Paper>
  );
}
