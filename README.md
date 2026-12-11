# Weather-Aware Truck Routing — Frontend

A full-stack truck route-planning application that helps users compare available routes using distance, estimated travel time, weather conditions, and weather-related risk assessments.

The frontend provides an interactive dashboard for entering journey details, viewing route alternatives on a map, inspecting checkpoint weather forecasts, and understanding the route recommendation returned by the backend.

The application is fully integrated with the deployed backend. Route analysis uses the live HTTP API, while the mock service remains available for development and testing.

## Project Status

**Live backend integration is complete.**

The frontend is deployed and connected to the production Django REST API. Users can submit journey details, receive route-analysis results, compare the routes returned by the backend, and inspect their weather and risk information.

The application uses `HttpRouteService` as its active route-analysis service. `MockRouteService` is retained for development and automated testing.

The backend handles route generation, weather retrieval, risk assessment, and route recommendations. The frontend handles journey input, data presentation, map interaction, and forecast inspection.

## Live Application

**Live frontend:**  
[https://weather-aware-truck-routing-web.vercel.app/](https://weather-aware-truck-routing-web.vercel.app/)

**Backend health check:**  
[https://weather-aware-truck-routing-backend.vercel.app/api/v1/health/](https://weather-aware-truck-routing-backend.vercel.app/api/v1/health/)

The health endpoint confirms that the backend API is responding. It does not independently verify the availability of external routing and weather providers.

## Repositories

| Project | Repository |
| --- | --- |
| Frontend | [Weather-Aware Truck Routing](https://github.com/Gloking-Glory/Weather-Aware-Truck-Routing) |
| Backend | [Weather-Aware Truck Routing Backend](https://github.com/Gloking-Glory/Weather-Aware-Truck-Routing-Backend-) |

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

### Journey Planning

Users can enter:

- Origin and destination using location autocomplete.
- Planned departure date and time.
- Truck load weight in pounds.
- Weather sampling interval of 10, 25, or 50 miles.
- Departure dates must be in the future and cannot be later than December 31, 2030. However, this input limit does not guarantee weather forecast availability for the selected date. Forecast availability depends on Open-Meteo.
The form validates the supplied information before submitting a route-analysis request.

### Location Autocomplete

Location search is handled through a Next.js API route:

`GET /api/locations/search?q={query}`

The server-side route communicates with Geoapify, normalises the returned locations, and provides suggestions to the frontend.

The Geoapify API key remains server-side and is not exposed to browser code.

### Route Comparison

The dashboard displays the routes returned by the backend.

Each route can show:

- Route name.
- Distance in miles.
- Estimated duration in minutes.
- Risk summary.
- Risk segments.
- Recommended-route status.

Route alternatives depend on the routes returned by TomTom. The backend requests up to two alternative routes, but the provider may return fewer. Therefore, three routes are not guaranteed for every journey.

The backend determines the recommended route. The frontend does not independently calculate route safety or choose the recommendation.

### Interactive Map

The application uses Leaflet and React Leaflet to display route alternatives.

Map functionality includes:

- Origin and destination markers.
- Route geometry.
- Risk-coloured route segments.
- Checkpoint markers.
- Checkpoint weather information.
- Selected-route highlighting.

### Checkpoint and Forecast Inspection

Users can select a route and inspect its checkpoints and available weather forecasts.

The forecast selector supports whole-hour forecast values from 0 to 48, based on the available forecast data.

Changing the selected forecast hour updates the displayed weather and risk information using the data already returned by the backend. It does not submit another route-analysis request.

Changing the selected route also updates the displayed route information without requiring a new analysis request.

### Analysis Outcomes

The frontend supports the three analysis outcomes returned by the backend:

| Status | Meaning |
| --- | --- |
| `RECOMMENDED` | A fully assessed eligible route has been selected by the backend. |
| `NO_SAFE_ROUTE` | Every available route has a known `NO_TRAVEL` hazard. |
| `INSUFFICIENT_DATA` | No route qualifies for recommendation, but the available data does not establish that every route is unsafe. |

The frontend displays the analysis outcome and the recommended route when one is available.

A successful API response does not always mean a route recommendation is available. The dashboard also handles responses where routes exist but none can be recommended, as well as responses with no available routes.

### Weather Provider Statuses

The backend reports the status of weather data retrieval:

| Status | Meaning |
| --- | --- |
| `AVAILABLE` | Weather data was retrieved and normalised without a location-level data error. |
| `REQUEST_FAILED` | An Open-Meteo HTTP request failed. |
| `RESPONSE_FAILED` | The provider response could not be accepted or did not match the expected structure. |
| `INVALID_DATA` | One or more location forecasts contained invalid data. |

These statuses help distinguish route-analysis outcomes from weather-provider problems.

### Loading and Error States

The dashboard handles pending requests, unsuccessful requests, and empty results.

The HTTP service handles:

- Backend validation errors.
- Backend error-detail responses.
- Connection failures.
- Invalid JSON responses.
- Invalid response structures.
- Request cancellation.

Successful HTTP responses are validated before being returned to the application.

## Application Architecture

The project follows a feature-oriented structure.

The route-planning feature contains its own components, hooks, services, and types.

### Main Layers

**Application layer**

Contains the Next.js application entry point and API routes.

**Components**

Display the journey form, route cards, map, checkpoint information, and analysis status.

**Hooks**

Manage reusable behaviour, including route-analysis mutations.

**Services**

Define the route-analysis service contract and its implementations.

**Types**

Define the request, response, location, route, weather, and risk data structures.

### Route-Analysis Flow

1. The user submits the journey planning form.
2. The form validates the input.
3. A typed `RouteAnalysisRequest` is created.
4. The `useRouteAnalysis` hook calls the configured route service.
5. `HttpRouteService` sends the request to the deployed backend.
6. The backend calculates available routes, retrieves weather forecasts, assesses risks, and determines the recommendation status.
7. The frontend validates and receives the `RouteAnalysisResponse`.
8. The dashboard displays the analysis outcome and available routes.
9. The backend-provided recommended route is selected when available.
10. The user can inspect routes, checkpoints, and forecast information without repeating the analysis request.

### Route Service Abstraction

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

- `HttpRouteService` — sends route-analysis requests to the backend using the browser's native `fetch` API. This is the active service used by the deployed application.
- `MockRouteService` — supplies illustrative route-analysis data for frontend development and automated testing.

The active service is configured in:

`src/features/route_planning/services/route_service_instance.ts`

The current configuration uses `HttpRouteService` and reads its backend base URL from `NEXT_PUBLIC_ROUTE_API_BASE_URL`.

### Backend Responsibilities

The backend is responsible for:

- Truck route generation through TomTom.
- Weather-provider communication through Open-Meteo.
- Checkpoint generation and arrival-time estimation.
- Weather forecast matching.
- Weather-risk assessment.
- Route risk summaries.
- Route recommendation decisions.
- API request validation.

### Frontend Responsibilities

The frontend is responsible for:

- Journey input and validation.
- Location autocomplete.
- Sending route-analysis requests.
- Displaying route alternatives.
- Interactive map rendering.
- Route and checkpoint selection.
- Forecast inspection.
- Displaying analysis outcomes and error states.

This separation keeps route-analysis and recommendation logic on the backend while the frontend focuses on user interaction and presentation.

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

### 1. Clone the Repository

```bash
git clone https://github.com/Gloking-Glory/Weather-Aware-Truck-Routing.git
```

### 2. Enter the Project Directory

```bash
cd Weather-Aware-Truck-Routing
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a local environment file:

```powershell
Copy-Item .env.example .env.local
```

Configure the variables in `.env.local`:

```env
GEOAPIFY_API_KEY=your_geoapify_api_key
NEXT_PUBLIC_ROUTE_API_BASE_URL=https://weather-aware-truck-routing-backend.vercel.app
```

`GEOAPIFY_API_KEY` is used by the server-side location search provider. Do not expose it through a `NEXT_PUBLIC_` variable.

`NEXT_PUBLIC_ROUTE_API_BASE_URL` identifies the backend API base URL used by `HttpRouteService` for live route analysis.

Do not add the route-analysis endpoint path to this variable. The HTTP service appends `/api/v1/routes/analyze/` automatically.

Do not commit `.env.local` or real API keys.

### 5. Start the Development Server

```bash
npm run dev
```

Open:

`http://localhost:3000`

The local application will use the configured backend URL for route analysis.

## Environment Variables

| Variable | Purpose |
| --- | --- |
| `GEOAPIFY_API_KEY` | Authenticates server-side Geoapify location searches. |
| `NEXT_PUBLIC_ROUTE_API_BASE_URL` | Backend API base URL required by `HttpRouteService` for live route analysis. |

Configure these variables locally in `.env.local` and in the appropriate Vercel deployment environment.

The `NEXT_PUBLIC_ROUTE_API_BASE_URL` variable is exposed to the browser because it is a public API URL, not a secret. Never place API keys or private credentials in a `NEXT_PUBLIC_` variable.

## Backend API Contract

The backend repository is:

[Weather-Aware Truck Routing Backend](https://github.com/Gloking-Glory/Weather-Aware-Truck-Routing-Backend-)

Production API base URL:

`https://weather-aware-truck-routing-backend.vercel.app`

Health endpoint:

`GET /api/v1/health/`

Route-analysis endpoint:

`POST /api/v1/routes/analyze/`

### Route-Analysis Request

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
  "departure_time": "2027-01-01T08:00:00+01:00",
  "load_weight_lbs": 25000,
  "sampling_interval_miles": 25
}
```

The backend validates the request independently.

Allowed sampling intervals are `10`, `25`, and `50`.

Departure time must include timezone information. Origin and destination must contain valid coordinates and must not represent the same location.

### Route-Analysis Response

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

### Important Response Fields

**Route geometry**

The backend returns GeoJSON `LineString` geometry. Coordinates use this order:

```json
[longitude, latitude]
```

**Risk summary**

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

**Risk segments**

Each risk segment includes its ID, checkpoint indices, distance information, geometry, risk level, assessment status, and forecast data.

**Checkpoints**

Each checkpoint includes its index, coordinates, distance, estimated arrival time, forecast availability, weather information, risk assessment, and available forecasts.

**Weather data**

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

### HTTP Error Handling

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

### Run All Tests

```bash
npm test -- --runInBand
```

### Run Tests in Watch Mode

```bash
npm run test:watch
```

### Run Tests with Coverage

```bash
npm run test:coverage
```

### Run a Specific Test File

```bash
npx jest src/features/route_planning/services/__tests__/http_route_service.test.ts --runInBand
```

## Code Quality and Production Build

Run the following checks before submitting changes.

### TypeScript Validation

```bash
npx tsc --noEmit
```

### ESLint

```bash
npm run lint
```

### Automated Tests

```bash
npm test -- --runInBand
```

### Production Build

```bash
npm run build
```

### Start the Production Server

```bash
npm run start
```

## Deployment

The frontend is deployed on Vercel and connected to the production backend.

**Production frontend**

```text
https://weather-aware-truck-routing-web.vercel.app/
```

**Production backend**

```text
https://weather-aware-truck-routing-backend.vercel.app
```

### Frontend Production Environment Variables

Configure the following variables in the frontend Vercel project settings:

| Variable | Purpose |
| --- | --- |
| `GEOAPIFY_API_KEY` | Geoapify API key used by the server-side location search route. |
| `NEXT_PUBLIC_ROUTE_API_BASE_URL` | Production backend base URL used for live route analysis. |

Production backend URL:

```env
NEXT_PUBLIC_ROUTE_API_BASE_URL=https://weather-aware-truck-routing-backend.vercel.app
```

The backend must also allow the deployed frontend origin through its CORS configuration.

### Deployment Verification

After a deployment or environment configuration change:

1. Confirm that the frontend deployment completes successfully.
2. Open the live frontend.
3. Confirm that location autocomplete returns suggestions.
4. Submit a valid route-analysis request.
5. Confirm that the backend returns an analysis response.
6. Confirm that available routes appear on the dashboard.
7. Inspect route geometry and checkpoint information on the map.
8. Change the forecast hour and confirm that the displayed forecast updates without another analysis request.
9. Check the analysis outcome and weather-provider status.

A successful backend health check confirms that the API responds. It does not prove that TomTom routing, Open-Meteo forecasts, or a complete route analysis are working.

## External Services

### TomTom Routing API

The backend uses the TomTom Routing API to calculate truck routes and available alternatives.

The number of routes returned depends on the alternatives available from TomTom. The application does not guarantee three routes for every request.

Official documentation: [TomTom Calculate Route API](https://developer.tomtom.com/routing-api/documentation/routing/calculate-route).

### Open-Meteo Forecast API

The backend uses the Open-Meteo Forecast API to retrieve hourly weather data for route checkpoints.

The requested hourly variables include:

- Temperature.
- Wind speed.
- Rain.
- Showers.
- Snowfall.
- Precipitation probability.
- Visibility.
- Weather code.

Official documentation: [Open-Meteo Forecast API](https://open-meteo.com/en/docs).

### Geoapify

The frontend uses Geoapify for location autocomplete through its server-side Next.js API route.

The Geoapify API key is stored in the server environment and is not exposed to browser code.

## Limitations and Notes

- Route availability depends on TomTom and the alternatives returned for a particular journey.
- Weather assessments depend on the availability and quality of Open-Meteo forecasts.
- Missing weather data may prevent a route from being recommended.
- Forecast availability is limited to the data returned by the provider.
- Route risk classifications follow the backend's defined thresholds and do not guarantee that a route is free from real-world hazards.
- A successful API response does not necessarily mean a route recommendation is available. The response may report `NO_SAFE_ROUTE` or `INSUFFICIENT_DATA`.
- Changing the displayed forecast hour does not trigger another route-analysis request; it uses the forecasts already included in the response.

## Author

### Glory Ayanwola

[LinkedIn](https://linkedin.com/in/ayanwola-glory) · [GitHub](https://github.com/Gloking-Glory)
