# Weather-Aware Truck Routing — Frontend

A truck route-planning application that helps users compare alternative routes using distance, estimated travel time, weather conditions, and route-risk assessments.

The frontend provides a dashboard for entering journey details, viewing route alternatives on an interactive map, inspecting checkpoint weather forecasts, and identifying the route recommended by the backend.

## Project Status

The frontend implementation, automated tests, and HTTP service preparation are complete.

The application currently uses `MockRouteService` by default. An HTTP implementation is available and follows the backend API contract, but it has not yet been activated.

The backend is responsible for route generation, weather retrieval, risk assessment, and route recommendations. The frontend handles user input and visualisation.

## Live Demo

[Open the frontend deployment](https://weather-aware-truck-routing-mocked.vercel.app/)

The deployed application currently uses mock route-analysis data.

## Technology Stack

| Technology | Purpose |
| --- | --- |
| Next.js 16 | Application framework and API routes |
| React 19 | User interface |
| TypeScript | Type safety and API contracts |
| Tailwind CSS 4 | Styling |
| TanStack Query v5 | Asynchronous route-analysis state |
| Leaflet | Interactive maps |
| React Leaflet | React integration for Leaflet |
| Geoapify | Location autocomplete |
| Jest | Automated testing |
| React Testing Library | Component and interaction testing |

## Features

### Journey planning

Users can enter:

- Origin and destination using location autocomplete.
- Planned departure date and time.
- Truck load weight in pounds.
- Weather sampling interval of 10, 25, or 50 miles.

The form validates the supplied information before submitting an analysis request.

### Location autocomplete

Location search is handled through a Next.js API route:

`GET /api/locations/search?q={query}`

The server-side route communicates with Geoapify, normalises the returned locations, and provides suggestions to the frontend.

The Geoapify API key remains server-side and is not exposed to browser code.

### Route comparison

The dashboard displays the routes returned by the analysis service.

Each route can show:

- Route name.
- Distance in miles.
- Estimated duration in minutes.
- Risk summary.
- Risk segments.
- Recommended-route status.

The backend determines the recommended route. The frontend does not independently calculate route safety or choose the recommendation.

### Interactive map

The application uses Leaflet and React Leaflet to display route alternatives.

Map functionality includes:

- Origin and destination markers.
- Route geometry.
- Risk-coloured route segments.
- Checkpoint markers.
- Checkpoint weather information.
- Selected-route highlighting.

### Checkpoint and forecast inspection

Users can select a route and inspect its checkpoints and available weather forecasts.

The forecast selector supports whole-hour forecast values from 0 to 48, based on the available forecast data.

Changing the selected route or forecast period updates the displayed information without submitting another route-analysis request.

### Analysis outcomes

The frontend supports these analysis statuses:

- `RECOMMENDED`
- `NO_SAFE_ROUTE`
- `INSUFFICIENT_DATA`

It also displays weather-provider statuses:

- `AVAILABLE`
- `REQUEST_FAILED`
- `RESPONSE_FAILED`
- `INVALID_DATA`

These statuses allow the dashboard to distinguish a successful recommendation from an analysis that has no safe route or insufficient data.

### Loading and error states

The dashboard handles pending requests, unsuccessful requests, and empty results.

The HTTP service also handles backend validation errors, connection failures, invalid JSON responses, and request cancellation.

## Application Architecture

The project follows a feature-oriented structure.

The route-planning feature contains its own components, hooks, services, and types.

### Main layers

### Application layer

Contains the Next.js application entry point and API routes.

### Components

Display the journey form, route cards, map, checkpoint information, and analysis status.

### Hooks

Manage reusable behaviour, including route-analysis mutations.

### Services

Define the route-analysis service contract and its implementations.

### Types

Define the request, response, location, route, weather, and risk data structures.

### Route-analysis flow

1. The user submits the journey planning form.
2. The form validates the input.
3. A typed `RouteAnalysisRequest` is created.
4. The `useRouteAnalysis` hook calls the configured route service.
5. The service returns a `RouteAnalysisResponse`.
6. The dashboard displays the analysis outcome and available routes.
7. The backend-provided recommended route is selected when available.
8. The user can inspect routes, checkpoints, and forecast information without repeating the analysis request.

### Route service abstraction

The frontend uses a common service interface:

```ts
export interface RouteService {
  analyzeRoute(
    request: RouteAnalysisRequest,
    signal?: AbortSignal
  ): Promise<RouteAnalysisResponse>;
}
```

Two implementations are available:

- `MockRouteService` — supplies illustrative route-analysis data for frontend development and testing.
- `HttpRouteService` — sends requests to the backend using the browser's native `fetch` API.

The active service is selected in:

`src/features/route_planning/services/route_service_instance.ts`

The mock implementation remains active by default.

## Project Structure

```text
src/
├── app/
│   ├── api/
│   │   └── locations/
│   │       └── search/
│   │           └── route.ts
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│   └── layout/
│
├── features/
│   └── route_planning/
│       ├── components/
│       ├── hooks/
│       ├── services/
│       │   ├── __tests__/
│       │   ├── http_route_service.ts
│       │   ├── mock_route_service.ts
│       │   ├── route_service.ts
│       │   └── route_service_instance.ts
│       └── types/
│           ├── location.ts
│           ├── route.ts
│           └── weather.ts
│
├── hooks/
│   └── use_debounce.ts
│
├── server/
│   └── location_search/
│       └── geoapify_provider.ts
│
└── services/
    └── location_search_service.ts

.env.example
jest.config.ts
jest.setup.ts
next.config.ts
package.json
tsconfig.json
```

## Getting Started

### Prerequisites

- Node.js compatible with the project's Next.js version.
- npm.
- A Geoapify API key for location autocomplete.
- Git.

### 1. Clone the repository

```bash
git clone https://github.com/Gloking-Glory/Weather-Aware-Truck-Routing.git
```

### 2. Enter the project directory

```bash
cd Weather-Aware-Truck-Routing
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a local environment file:

```powershell
Copy-Item .env.example .env
```

Configure the variables in `.env`:

```env
GEOAPIFY_API_KEY=your_geoapify_api_key
NEXT_PUBLIC_ROUTE_API_BASE_URL=https://weather-aware-truck-routing-backend.vercel.app
```

`GEOAPIFY_API_KEY` is used by the server-side location search provider. Do not expose it through a `NEXT_PUBLIC_` variable.

`NEXT_PUBLIC_ROUTE_API_BASE_URL` identifies the backend API base URL for the prepared HTTP integration. The mock service remains active until the service configuration is deliberately switched to the HTTP implementation.

Do not commit `.env` or real API keys.

### 5. Start the development server

```bash
npm run dev
```

Open:

`http://localhost:3000`

## Environment Variables

| Variable | Purpose |
| --- | --- |
| `GEOAPIFY_API_KEY` | Authenticates server-side Geoapify location searches |
| `NEXT_PUBLIC_ROUTE_API_BASE_URL` | Backend API base URL for route-analysis integration |

Configure these variables locally in `.env` and in the appropriate Vercel deployment environments.

## Backend API Contract

The backend repository is:

[Weather-Aware Truck Routing Backend](https://github.com/Gloking-Glory/Weather-Aware-Truck-Routing-Backend-)

Production API base URL:

`https://weather-aware-truck-routing-backend.vercel.app`

### Route-analysis endpoint

```http
POST /api/v1/routes/analyze/
Content-Type: application/json
Accept: application/json
```

### Request structure

The frontend sends a `RouteAnalysisRequest`:

```json
{
  "origin": {
    "name": "Lagos",
    "latitude": 6.5244,
    "longitude": 3.3792
  },
  "destination": {
    "name": "Ibadan",
    "latitude": 7.3775,
    "longitude": 3.947
  },
  "departure_time": "2026-12-11T08:00:00+01:00",
  "load_weight_lbs": 25000,
  "sampling_interval_miles": 25
}
```

The backend validates the request independently.

Allowed sampling intervals are `10`, `25`, and `50`.

Departure time must include timezone information. Origin and destination must contain valid coordinates and must not represent the same location.

### Response structure

A successful response follows the `RouteAnalysisResponse` interface:

```ts
interface RouteAnalysisResponse {
  analysis_status:
    | "RECOMMENDED"
    | "NO_SAFE_ROUTE"
    | "INSUFFICIENT_DATA";

  recommended_route_id: string | null;

  weather_provider_status:
    | "AVAILABLE"
    | "REQUEST_FAILED"
    | "RESPONSE_FAILED"
    | "INVALID_DATA";

  routes: RouteAlternative[];
}
```

Each route contains:

```ts
interface RouteAlternative {
  id: string;
  name: string;
  distance_miles: number;
  duration_minutes: number;
  geometry: RouteGeometry;
  risk_summary_miles: RiskSummary;
  risk_segments: RouteRiskSegment[];
  checkpoints: RouteCheckpoint[];
}
```

The detailed structures are defined in:

- `src/features/route_planning/types/route.ts`
- `src/features/route_planning/types/weather.ts`

### Important response fields

### Route geometry

The backend returns GeoJSON LineString geometry. Coordinates use this order:

```json
[longitude, latitude]
```

### Risk summary

The route risk summary includes:

- `low_miles`
- `moderate_miles`
- `high_miles`
- `severe_miles`
- `no_travel_miles`
- `partially_assessed_miles`
- `unavailable_miles`
- `average_risk_score`
- `assessment_status`

### Risk segments

Each risk segment includes its ID, checkpoint indices, distance information, geometry, risk level, assessment status, and forecast data.

### Checkpoints

Each checkpoint includes its index, coordinates, distance, estimated arrival time, forecast availability, weather information, risk assessment, and available forecasts.

### Weather data

Weather fields include:

- `sample_time`
- `temperature_f`
- `wind_speed_mph`
- `rain_inches`
- `showers_inches`
- `rainfall_inches`
- `snowfall_inches`
- `precipitation_probability_percent`
- `visibility_meters`
- `weather_code`

Weather and risk fields may be `null` where the response contract permits unavailable data.

The frontend validates the structure of successful HTTP responses before returning them to the application.

### HTTP error handling

The backend may return validation errors or provider-related failures.

The HTTP service supports field-level validation messages and backend `detail` messages.

The backend currently uses:

| HTTP status | Meaning |
| --- | --- |
| `200` | Successful analysis |
| `400` | Invalid request |
| `502` | External provider request or response failure |
| `503` | Provider configuration or availability failure |

The frontend converts unsuccessful responses into errors that can be displayed by the dashboard.

## Testing

The project uses Jest and React Testing Library.

Tests cover:

- Form validation.
- Location autocomplete and search behaviour.
- Route-analysis service behaviour.
- HTTP request construction.
- HTTP response validation.
- Backend error handling.
- Request cancellation.
- Route cards and route selection.
- Checkpoint weather and forecast selection.
- Map rendering and route highlighting.
- Analysis outcomes and dashboard states.

### Run all tests

```bash
npm test -- --runInBand
```

### Run tests in watch mode

```bash
npm run test:watch
```

### Run tests with coverage

```bash
npm run test:coverage
```

### Run a specific test file

```bash
npx jest src/features/route_planning/services/__tests__/http_route_service.test.ts --runInBand
```

## Code Quality and Production Build

Run the following checks before submitting changes:

### TypeScript validation

```bash
npx tsc --noEmit
```

### ESLint

```bash
npm run lint
```

### Automated tests

```bash
npm test -- --runInBand
```

### Production build

```bash
npm run build
```

### Start the production server

```bash
npm run start
```

## Current Integration Boundary

The frontend has an HTTP service implementation, but the application still uses the mock service by default.

The remaining step before live route analysis is to deliberately activate the HTTP implementation, configure the backend URL in the deployment environment, and verify the complete request and response flow against the deployed backend.

Until that change is made, the application continues to use mock route-analysis data.

The frontend is responsible for:

- Journey input and validation.
- Location selection.
- Route presentation.
- Map interaction.
- Checkpoint and forecast inspection.
- Displaying backend analysis outcomes.

The backend is responsible for:

- Route generation.
- Weather-provider communication.
- Weather-risk assessment.
- Route recommendations.
- API request validation.

This separation keeps route-analysis logic on the backend and presentation logic on the frontend.

## Repository

[GitHub — Weather-Aware Truck Routing](https://github.com/Gloking-Glory/Weather-Aware-Truck-Routing)

## Author

### Glory Ayanwola

[LinkedIn](https://linkedin.com/in/ayanwola-glory) · [GitHub](https://github.com/Gloking-Glory)
