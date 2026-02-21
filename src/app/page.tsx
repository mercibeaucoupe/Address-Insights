'use client'

import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Paper from '@mui/material/Paper'
import AddressInput from '@/components/AddressInput'
import SearchHistory from '@/components/SearchHistory'
import Avatar from '@mui/material/Avatar'
import DirectionsWalkIcon from '@mui/icons-material/DirectionsWalk'
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar'
import LocationCityIcon from '@mui/icons-material/LocationCity'
import MapIcon from '@mui/icons-material/Map'
import LocationPinIcon from '@mui/icons-material/LocationPin'

export default function HomePage() {
	return (
		<Box
			sx={{
				minHeight: '100vh',
				bgcolor: 'background.default',
				py: 8,
			}}
		>
			<Container maxWidth="md">
				<Box
					sx={{ 
            textAlign: 'center', 
            mb: 6, 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center' 
          }}
				>
					<Avatar
						sx={{
							bgcolor: 'primary.main',
							color: 'white',
							width: 60,
							height: 60,
							mb: 2,
						}}
					>
						<LocationPinIcon />
					</Avatar>
					<Typography
						variant="h1"
						sx={{
							fontWeight: 800,
							mb: 2,
							fontSize: { xs: '2rem', md: '3rem' },
						}}
					>
						Address Insights
					</Typography>
					<Typography
						variant="h5"
						sx={{
							color: 'text.secondary',
							fontWeight: 400,
							mb: 4,
						}}
					>
						Discover walkability, drivability, and nearby amenities for any address
					</Typography>
				</Box>

				<Paper
					elevation={8}
					sx={{
						p: 4,
						borderRadius: 3,
					}}
				>
					<AddressInput />
					<SearchHistory />
				</Paper>

				<Box
					sx={{
						display: 'grid',
						gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(3, 1fr)' },
						gap: 3,
						mt: 6,
					}}
				>
					{[
						{
							icon: <DirectionsWalkIcon />,
							title: 'Smart Scoring',
							description: 'Custom algorithms analyze walking and driving accessibility',
              color: 'oklch(54.6% 0.245 262.881)',
              bgColor: 'oklch(93.2% 0.032 255.585)'
						},
						{
							icon: <LocationPinIcon />,
							title: 'Interactive Maps',
							description: 'Visualize nearby amenties and points of interest',
              color: 'oklch(72.3% 0.219 149.579)',
              bgColor: 'oklch(96.2% 0.044 156.743)'
						},
						{
							icon: <LocationCityIcon />,
							title: 'Urban Analysis',
							description: 'Understand urban vs suburban characteristics',
              color: 'oklch(55.8% 0.288 302.321)',
              bgColor: 'oklch(94.6% 0.033 307.174)'
						},
					].map((feature) => (
						<Paper
              variant="outlined"
							key={feature.title}
							sx={{
								p: 3,
								borderRadius: 2,
								border: '1px solid',
								borderColor: 'divider',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
							}}
						>
              <Avatar sx={{ bgcolor: feature.bgColor, color: feature.color, width: 40, height: 40 }}>
							  {feature.icon}
              </Avatar>
							<Typography variant="h6" sx={{ mt: 1, fontWeight: 600, color: 'text.primary' }}>
								{feature.title}
							</Typography>
							<Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
								{feature.description}
							</Typography>
						</Paper>
					))}
				</Box>
			</Container>
		</Box>
	)
}
