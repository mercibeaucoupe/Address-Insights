'use client';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import { getScoreColor, getWalkingScoreLabel, getDrivingScoreLabel } from '@/lib/scoring';

interface ScoreCardProps {
  title: string;
  score: number;
  description?: string;
  icon?: React.ReactNode;
  scoreType?: 'walking' | 'driving';
}

export default function ScoreCard({ title, score, description, icon, scoreType = 'walking' }: ScoreCardProps) {
  const color = getScoreColor(score);
  const label = scoreType === 'driving' ? getDrivingScoreLabel(score) : getWalkingScoreLabel(score);

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              {title}
            </Typography>
            <Typography variant="h3" sx={{ color, fontWeight: 700 }}>
              {score}
            </Typography>
            <Typography variant="body2" sx={{ color, mt: 0.5 }}>
              {label}
            </Typography>
            {description && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {description}
              </Typography>
            )}
          </Box>
          <Box sx={{ position: 'relative', display: 'inline-flex' }}>
            <CircularProgress
              variant="determinate"
              value={100}
              size={70}
              thickness={4}
              sx={{ color: 'grey.200' }}
            />
            <CircularProgress
              variant="determinate"
              value={score}
              size={70}
              thickness={4}
              sx={{
                color,
                position: 'absolute',
                left: 0,
                '& .MuiCircularProgress-circle': {
                  strokeLinecap: 'round',
                },
              }}
            />
            <Box
              sx={{
                top: 0,
                left: 0,
                bottom: 0,
                right: 0,
                position: 'absolute',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {icon}
            </Box>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
