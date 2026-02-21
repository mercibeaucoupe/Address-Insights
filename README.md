# Address Insights

A web application that provides walkability scores, driving scores, and urban index ratings for any US address. Built with Next.js, MUI, and Mapbox.

**Live Demo:** https://address-insights-teal.vercel.app

## Features

- **Walking Score (0-100)**: Based on nearby amenities within 0.5 miles (restaurants, cafes, grocery stores, parks, schools, transit)
- **Driving Score (0-100)**: Based on access to services within 3 miles (hospitals, shopping, entertainment, gyms)
- **Urban/Suburban Index**: Classification based on amenity density (Urban, Suburban, or Rural)
- **Interactive Map**: Visualize the address and all nearby amenities with color-coded markers
- **Search History**: Recent searches stored in browser localStorage
- **Shareable URLs**: Each address has a unique URL that can be shared

## What I Built vs AI-Generated

### Personally Built
- Project architecture and design decisions
- Scoring algorithm logic and heuristics
- API route design for secure Mapbox integration
- Component structure and state management
- Test specifications and edge cases

### AI-Assisted
- Boilerplate code generation
- MUI component styling
- TypeScript interface definitions
- Test implementation details
- Documentation formatting

## Approach

1. **Simple Heuristics**: The scoring uses straightforward amenity counting within defined radii, weighted by category importance and distance decay
2. **Client-Side History**: Using localStorage keeps the app simple without needing a database
3. **Server-Side API Proxy**: Mapbox requests go through Next.js API routes to keep the token secure
4. **Shareable via URL**: Address is encoded in the URL path with coordinates as query params for reliable sharing

## Design Decisions

- **Mapbox over Google Maps**: Better free tier limits and simpler API for POI searches
- **MUI Components**: Consistent, professional UI with minimal custom CSS
- **App Router**: Using Next.js 14+ App Router for better server/client component separation
- **Simple Scoring**: Chose interpretable heuristics over complex algorithms - the goal is demonstration, not authoritative scores

## Local Development

### Prerequisites
- Node.js 18+
- Mapbox account with API token

### Setup

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create `.env.local` with your Mapbox token:
   ```
   NEXT_PUBLIC_MAPBOX_TOKEN=pk.your_token_here
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000)

### Running Tests

```bash
npm test
```

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **UI**: MUI (Material UI) v5
- **Maps**: Mapbox GL JS + react-map-gl
- **Language**: TypeScript
- **Testing**: Jest + React Testing Library
- **Deployment**: Vercel

## Scoring Methodology

### Walking Score
- Searches for amenities within 800m (~0.5 miles)
- Categories: restaurants, cafes, grocery, parks, schools, transit
- Formula: `min(100, weighted_count * 5)`
- Weights: Transit and grocery get 2x weight, parks and schools get 1.5x
- Distance decay: Closer amenities contribute more

### Driving Score
- Searches for amenities within 5km (~3 miles)
- Categories: hospitals, shopping centers, entertainment, gyms
- Formula: `min(100, weighted_count * 2)`

### Urban Index
- Based on amenity density (amenities per square mile within walking radius)
- Urban: >50 amenities/sq mi
- Suburban: 15-50 amenities/sq mi
- Rural: <15 amenities/sq mi

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── geocode/route.ts    # Address lookup
│   │   └── amenities/route.ts  # POI search
│   ├── address/[slug]/page.tsx # Insights page
│   └── page.tsx                # Home page
├── components/
│   ├── AddressInput.tsx        # Autocomplete search
│   ├── ScoreCard.tsx           # Score display
│   ├── MapView.tsx             # Interactive map
│   └── ...
├── lib/
│   ├── scoring.ts              # Score calculations
│   ├── storage.ts              # localStorage utils
│   └── mapbox.ts               # Mapbox helpers
└── types/
    └── index.ts                # TypeScript interfaces
```

## License

MIT
