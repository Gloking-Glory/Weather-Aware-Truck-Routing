# Weather-Aware Truck Routing — Frontend

A web application for planning truck journeys and comparing alternative routes based on weather conditions, estimated travel time, distance, and route safety.

The frontend provides an interactive route-planning dashboard where users can enter their journey details, compare alternative routes on a map, inspect weather conditions at route checkpoints, and identify the backend-recommended route.

The application is built with Next.js, React, TypeScript, Tailwind CSS, TanStack Query, and Leaflet.

> **Current development status:** The frontend implementation and automated testing are complete. Route analysis currently uses a mock service. The next stage is integrating the frontend with the Django REST Framework backend, which will provide actual route data, weather forecasts, risk assessments, and route recommendations.

---

## Live Demo

[Open the production deployment](https://weather-aware-truck-routing-mocked.vercel.app/)

The deployed frontend currently uses mock route-analysis data. It demonstrates the frontend experience; live route generation, weather retrieval, and risk assessment depend on the Django backend integration.

## Table of Contents

1. [Project Overview](#project-overview)
2. [Features](#features)
3. [Technology Stack](#technology-stack)
4. [Application Architecture](#application-architecture)
5. [Project Structure](#project-structure)
6. [Getting Started](#getting-started)
7. [Environment Variables](#environment-variables)
8. [How the Application Works](#how-the-application-works)
9. [Frontend and Backend API Contract](#frontend-and-backend-api-contract)
10. [Backend Implementation Requirements](#backend-implementation-requirements)
11. [Testing](#testing)
12. [Production Build](#production-build)
13. [Current Limitations and Future Integration](#current-limitations-and-future-integration)

---

## Project Overview

Planning a truck journey involves more than finding the shortest route between two locations. Weather conditions can affect visibility, road safety, travel time, and the suitability of a route for a particular journey.

This application is designed to help users compare alternative routes using weather information and route-risk assessments.

Users provide:

- Starting location.
- Destination.
- Planned departure date and time.
- Truck load weight in pounds.
- Weather sampling interval.

The application then presents alternative routes, displays their risk levels on an interactive map, and highlights the route recommended by the backend.

The frontend is responsible for collecting journey information and presenting the results. Route generation, weather analysis, risk calculations, and route recommendations are expected to be handled by the backend.

---

## Features

### 1. Journey Planning

The journey planning form collects the information required to analyse a truck journey.

**Origin and destination**

- Location autocomplete powered by Geoapify.
- Search suggestions appear after the user enters at least three characters.
- Search requests are debounced by 400 milliseconds to reduce unnecessary API calls.
- Suggestions include location names and geographical coordinates.
- Users must select a suggestion rather than relying on manually entered text.
- Editing a previously selected location invalidates its stored coordinates.

**Departure date and time**

- Uses a date-and-time input.
- Prevents users from selecting a departure time in the past.
- Sends the selected time to the backend in ISO 8601 format.

**Truck load weight**

- Accepts a positive numerical weight in pounds.
- Rejects zero, negative, and invalid values.

**Weather sampling interval**

Users can select one of three sampling intervals:

- 10 miles.
- 25 miles.
- 50 miles.

The selected interval is included in the route-analysis request.

### 2. Location Search

Location search is handled through a Next.js API route rather than calling Geoapify directly from the browser.

Endpoint:

`GET /api/locations/search?q={query}`

The server-side route:

- Validates the search query.
- Rejects queries shorter than three characters.
- Rejects queries longer than 120 characters.
- Calls the Geoapify geocoding autocomplete API.
- Normalises the provider response into the application's location format.
- Returns a maximum of five suggestions.
- Handles provider errors without exposing the API key to the browser.

This keeps the Geoapify API key on the server.

### 3. Alternative Route Comparison

After a successful analysis, the dashboard displays three alternative routes.

Each route card presents route information, including:

- Route name.
- Total distance.
- Estimated travel duration.
- Risk summary.
- Risk distribution across the route.
- Recommended-route status.

The backend determines which route is recommended.

The frontend does not calculate route safety or independently choose the recommended route.

### 4. Interactive Route Map

The application uses Leaflet and React Leaflet to display route alternatives geographically.

Map functionality includes:

- Origin and destination markers.
- Route geometry for all available alternatives.
- Risk-coloured route segments.
- Checkpoint markers.
- Weather information in checkpoint popups.
- Visual highlighting of the selected route.
- Reduced emphasis on unselected routes.
- Automatic map positioning based on the selected route.

The map remains sticky on desktop when route results are displayed, allowing users to compare route cards without repeatedly scrolling back to the map.

On smaller screens, the map follows the normal document layout.

### 5. Checkpoint Weather Information

The checkpoint weather panel displays weather information for the selected route's first checkpoint.

It includes:

- Checkpoint name.
- Estimated arrival time.
- Risk level.
- Temperature.
- Wind speed.
- Precipitation probability.
- Visibility.
- Weather description.

Users can inspect available forecast periods:

- Arrival time.
- 24 hours after arrival.
- 48 hours after arrival.

Changing the selected route updates the checkpoint information. Changing the forecast period updates the displayed weather conditions without submitting another route-analysis request.

### 6. Loading and Error States

The dashboard provides feedback during route analysis.

- Displays a loading indicator while the analysis request is pending.
- Prevents duplicate form submissions while a request is running.
- Displays an error message when route analysis fails.
- Allows users to dismiss the error.
- Displays an initial empty state before the first analysis.

### 7. Responsive Layout

The dashboard adapts to different screen sizes.

On larger screens:

- The journey planning form and checkpoint weather panel appear in the left column.
- The route map and alternative route cards appear in the right column.
- The map remains visible while users compare routes.

On smaller screens:

- The content follows a single-column layout.
- The map and checkpoint panel appear in the normal document flow.
- Form controls and route cards remain accessible without requiring a desktop screen.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | React framework and application routing |
| React 19 | User interface and component development |
| TypeScript | Static typing and application contracts |
| Tailwind CSS 4 | Styling and responsive layouts |
| TanStack Query v5 | Route-analysis mutation and asynchronous state management |
| Leaflet | Interactive maps |
| React Leaflet | React integration for Leaflet |
| Geoapify | Location autocomplete and geocoding |
| Jest | Automated testing |
| React Testing Library | Component and integration testing |
| Jest DOM | DOM assertions in tests |

### Why these technologies?

**Next.js**

Provides the application framework, App Router, and server-side API routes. The location search proxy also allows the Geoapify key to remain server-side.

**TypeScript**

Defines the request and response contracts shared by the frontend components and service layer. Strict TypeScript checking is enabled.

**TanStack Query**

Manages the asynchronous route-analysis mutation, including loading, success, and error states.

**Leaflet and React Leaflet**

Provide the interactive map and geographic visualisation of alternative routes.

**Jest and React Testing Library**

Verify component behaviour, user interactions, route selection, form validation, and dashboard integration.

---

## Application Architecture

The frontend follows a feature-oriented structure.

The main application page coordinates the dashboard, while route-planning functionality is organised into its own feature directory.

### Main architectural layers

**Application layer**

Contains the Next.js application entry point and API routes.

**Components**

Responsible for displaying the dashboard, journey form, route cards, map, and weather information.

**Hooks**

Manage reusable application behaviour, including route-analysis mutations.

**Services**

Provide an abstraction for external operations such as location search and route analysis.

**Types**

Define the data structures used throughout the application.

**Utilities**

Contain reusable helper functions and validation logic.

### Route analysis flow

1. The user completes the journey planning form.
2. The form validates the supplied information.
3. A typed `RouteAnalysisRequest` is created.
4. The `useRouteAnalysis` hook submits the request through the route service.
5. The route service returns a `RouteAnalysisResponse`.
6. The dashboard stores the returned route data.
7. The backend-provided recommended route is selected.
8. The route cards, map, and checkpoint weather panel display the returned information.
9. Selecting another route updates the map and checkpoint panel without repeating the analysis request.

The current route service is a mock implementation. It will be replaced or supplemented by an HTTP implementation during backend integration.

---

## Project Structure

The following is the main frontend structure:

```text
weather-aware-truck-routing/
│
├── public/
│
├── src/
│   │
│   ├── app/
│   │   ├── api/
│   │   │   └── locations/
│   │   │       └── search/
│   │   │           └── route.ts
│   │   │
│   │   ├── __tests__/
│   │   │   └── page.test.tsx
│   │   │
│   │   ├── layout.tsx
│   │   └── page.tsx
│   │
│   ├── components/
│   │   └── layout/
│   │       └── dashboard_header.tsx
│   │
│   ├── features/
│   │   └── route_planning/
│   │       │
│   │       ├── components/
│   │       │   ├── __tests__/
│   │       │   ├── utilities/
│   │       │   ├── checkpoint_weather_panel.tsx
│   │       │   ├── forecast_selector.tsx
│   │       │   ├── leaflet_route_map.tsx
│   │       │   ├── location_autocomplete.tsx
│   │       │   ├── route_card.tsx
│   │       │   ├── route_list.tsx
│   │       │   ├── route_map.tsx
│   │       │   ├── route_planning_form.tsx
│   │       │   └── weather_metric.tsx
│   │       │
│   │       ├── hooks/
│   │       │   └── use_route_analysis.ts
│   │       │
│   │       ├── services/
│   │       │   ├── mock_route_service.ts
│   │       │   ├── route_service.ts
│   │       │   └── route_service_instance.ts
│   │       │
│   │       └── types/
│   │           ├── location.ts
│   │           ├── route.ts
│   │           └── weather.ts
│   │
│   ├── hooks/
│   │   └── use_debounce.ts
│   │
│   ├── server/
│   │   └── location_search/
│   │       └── geoapify_provider.ts
│   │
│   └── services/
│       └── location_search_service.ts
│
├── coverage/
├── .env.example
├── jest.config.ts
├── jest.setup.ts
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── tsconfig.json
└── README.md
```

---

## Getting Started

### Prerequisites

Install the following before running the application:

- Node.js (a recent version compatible with the installed Next.js release).
- npm.
- A Geoapify API key for location autocomplete.
- Git.

### 1. Clone the repository

```bash
git clone https://github.com/Gloking-Glory/Weather-Aware-Truck-Routing.git
```

### 2. Navigate into the project

```bash
cd Weather-Aware-Truck-Routing
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create your local environment file from the committed example in the project root:

```bash
cp .env.example .env
```

On Windows PowerShell, use:

```powershell
Copy-Item .env.example .env
```

Open `.env` and replace the placeholder with your Geoapify API key:

```env
GEOAPIFY_API_KEY=your_geoapify_api_key
```

Keep `.env` local. It is ignored by Git and must not be committed. The `.env.example` file contains only a placeholder and should remain in the repository so other developers know which variables to configure.

### 5. Start the development server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

The application should now be available locally.

---

## Environment Variables

### Current frontend environment variable

| Variable | Required | Purpose |
|---|---|---|
| `GEOAPIFY_API_KEY` | Yes | Authenticates server-side location autocomplete requests |

The Geoapify key is accessed only by the server-side provider.

It must not be renamed to `NEXT_PUBLIC_GEOAPIFY_API_KEY`, because that would expose it to browser-side code.

For local development, store the key in the root `.env` file. Next.js loads `.env` automatically. Restart the development server after changing environment variables.

For the Vercel deployment, configure `GEOAPIFY_API_KEY` in the Vercel project's **Settings → Environment Variables**. Add it to the Production environment, and to Preview or Development if those deployments need location search. Redeploy after adding or changing the variable. Do not commit the real key or upload your local `.env` file to GitHub.

### Backend environment configuration

The frontend does not yet have a configured Django API URL because route analysis currently uses a mock service.

During integration, the backend connection URL will be introduced through the chosen HTTP service or a Next.js server-side proxy. The final variable name and configuration will be documented when that integration is implemented.

---

## How the Application Works

### Location autocomplete

The location autocomplete component calls:

```http
GET /api/locations/search?q=Lagos
```

A successful response has this structure:

```json
{
  "locations": [
    {
      "id": "location-1",
      "name": "Lagos, Nigeria",
      "latitude": 6.5244,
      "longitude": 3.3792
    }
  ]
}
```

The selected location is stored as:

```json
{
  "name": "Lagos, Nigeria",
  "latitude": 6.5244,
  "longitude": 3.3792
}
```

### Route analysis

The route-analysis operation uses a service abstraction:

```ts
export interface RouteService {
  analyzeRoute(
    request: RouteAnalysisRequest,
    signal?: AbortSignal
  ): Promise<RouteAnalysisResponse>;
}
```

The application currently uses `MockRouteService`, which returns three illustrative route alternatives.

This makes it possible to develop and test the frontend independently of the backend.

When the Django API is ready, the mock implementation can be replaced with an HTTP-based service that follows the same interface.

---

# Frontend and Backend API Contract

The backend must follow the data structures expected by the frontend.

The frontend and backend should agree on the request and response contracts before integration begins.

## 1. Route analysis endpoint

The expected endpoint is:

```http
POST /api/v1/routes/analyze/
Content-Type: application/json
Accept: application/json
```

The endpoint receives journey information and returns alternative routes with their associated weather and risk information.

## 2. Request structure

The frontend sends the following request:

```json
{
  "origin": {
    "name": "Lagos, Nigeria",
    "latitude": 6.5244,
    "longitude": 3.3792
  },
  "destination": {
    "name": "Ibadan, Nigeria",
    "latitude": 7.3775,
    "longitude": 3.947
  },
  "departure_time": "2026-12-10T08:00:00.000Z",
  "load_weight_lbs": 35000,
  "sampling_interval_miles": 25
}
```

### Request fields

| Field | Type | Description |
|---|---|---|
| `origin` | Object | Starting location |
| `origin.name` | String | Selected origin name |
| `origin.latitude` | Number | Origin latitude |
| `origin.longitude` | Number | Origin longitude |
| `destination` | Object | Destination location |
| `destination.name` | String | Selected destination name |
| `destination.latitude` | Number | Destination latitude |
| `destination.longitude` | Number | Destination longitude |
| `departure_time` | ISO 8601 string | Planned departure date and time |
| `load_weight_lbs` | Number | Truck load weight in pounds |
| `sampling_interval_miles` | Number | Weather sampling interval |

The allowed sampling intervals are:

```text
10
25
50
```

The backend should validate these values independently. Frontend validation must not be treated as a security boundary.

## 3. Expected response structure

A successful response must follow this general structure:

```json
{
  "recommended_route_id": "route-2",
  "routes": [
    {
      "id": "route-1",
      "name": "Fastest Route",
      "distance_miles": 215,
      "duration_minutes": 240,
      "geometry": {
        "type": "LineString",
        "coordinates": [
          [3.3792, 6.5244],
          [3.52, 6.65],
          [3.68, 6.82]
        ]
      },
      "risk_summary": {
        "low": 4,
        "moderate": 3,
        "high": 2,
        "severe": 0,
        "no_travel": 0
      },
      "risk_segments": [
        {
          "id": "segment-1",
          "coordinates": [
            [3.3792, 6.5244],
            [3.52, 6.65]
          ],
          "risk_level": "LOW"
        },
        {
          "id": "segment-2",
          "coordinates": [
            [3.52, 6.65],
            [3.68, 6.82]
          ],
          "risk_level": "MODERATE"
        }
      ],
      "checkpoints": [
        {
          "id": "checkpoint-1",
          "name": "Midpoint Checkpoint",
          "latitude": 6.82,
          "longitude": 3.68,
          "eta": "2026-12-10T10:00:00.000Z",
          "risk_level": "LOW",
          "weather": {
            "temperature_f": 48,
            "wind_speed_mph": 8,
            "precipitation_probability": 10,
            "visibility_miles": 10,
            "description": "Clear skies"
          },
          "forecasts": [
            {
              "forecast_hour": 0,
              "estimated_time": "2026-12-10T10:00:00.000Z",
              "weather": {
                "temperature_f": 48,
                "wind_speed_mph": 8,
                "precipitation_probability": 10,
                "visibility_miles": 10,
                "description": "Clear skies"
              },
              "risk_level": "LOW"
            },
            {
              "forecast_hour": 24,
              "estimated_time": "2026-12-11T10:00:00.000Z",
              "weather": {
                "temperature_f": 42,
                "wind_speed_mph": 15,
                "precipitation_probability": 40,
                "visibility_miles": 7,
                "description": "Light rain"
              },
              "risk_level": "MODERATE"
            },
            {
              "forecast_hour": 48,
              "estimated_time": "2026-12-12T10:00:00.000Z",
              "weather": {
                "temperature_f": 35,
                "wind_speed_mph": 25,
                "precipitation_probability": 70,
                "visibility_miles": 4,
                "description": "Heavy rain"
              },
              "risk_level": "HIGH"
            }
          ]
        }
      ]
    }
  ]
}
```

This is an illustrative response showing the expected structure. The backend should return actual route and weather data, not the sample values above.

A successful analysis should return three route alternatives for this assessment.

---

## Backend Implementation Requirements

The Django backend is responsible for the actual route-analysis process.

The frontend should not duplicate these calculations.

### 1. Route generation

The backend must:

- Accept origin and destination coordinates.
- Generate three alternative routes between the selected locations.
- Obtain usable geographic geometry for each route.
- Calculate or obtain route distance.
- Calculate or obtain estimated travel duration.
- Return the geometry in GeoJSON LineString format.

**Important coordinate convention**

GeoJSON coordinates must use:

```json
[longitude, latitude]
```

For example:

```json
[3.3792, 6.5244]
```

This ordering is important because the frontend map uses GeoJSON longitude-latitude ordering.

Checkpoint objects use separate `latitude` and `longitude` fields.

### 2. Weather data

The backend must obtain weather information relevant to each route and its checkpoints.

Each weather result should include:

| Field | Type | Unit |
|---|---|---|
| `temperature_f` | Number | Fahrenheit |
| `wind_speed_mph` | Number | Miles per hour |
| `precipitation_probability` | Number | Percentage |
| `visibility_miles` | Number | Miles |
| `description` | String | Weather description |

Weather forecasts should be associated with the relevant checkpoint and estimated arrival time.

The frontend currently supports forecast periods of 0, 24, and 48 hours.

The backend should return the actual forecast timestamps and weather conditions for those periods.

### 3. Weather-risk assessment

The backend must determine the risk associated with route segments and checkpoints.

The frontend supports these risk levels:

```text
LOW
MODERATE
HIGH
SEVERE
NO_TRAVEL
```

Risk assessment should consider the weather information relevant to the route.

The backend should:

- Assess weather conditions along each alternative route.
- Assign a risk level to each route segment.
- Assign a risk level to each checkpoint.
- Provide a risk summary for each route.
- Apply consistent risk-assessment rules across all alternatives.

The backend must own the risk calculations. The frontend only displays the returned risk levels.

### 4. Risk summary

Each route must include:

```json
{
  "low": 4,
  "moderate": 3,
  "high": 2,
  "severe": 0,
  "no_travel": 0
}
```

These values should represent the backend's risk distribution for that route.

The backend should define and document the counting basis consistently, for example whether the counts represent assessed route segments or weather sampling points.

### 5. Route recommendation

The backend must select the recommended route using its route-risk assessment and the route information available.

The response must include:

```json
{
  "recommended_route_id": "route-2"
}
```

The ID must match one of the route IDs in the `routes` array.

The frontend will use this ID to identify and mark the recommended route.

The recommended route must not simply be assumed to be the shortest or fastest route. Its selection should follow the backend's defined recommendation logic.

### 6. Checkpoints

Each route should include checkpoint information.

A checkpoint must provide:

- Unique ID.
- Name.
- Latitude and longitude.
- Estimated arrival time.
- Current or arrival weather conditions.
- Risk level.
- Available forecast periods.

The frontend map can display checkpoint markers, while the checkpoint weather panel currently displays the first checkpoint belonging to the selected route.

### 7. API validation

The backend should validate all incoming request fields.

At a minimum:

- Origin and destination must contain valid coordinates.
- Coordinates must be within valid geographical ranges.
- Origin and destination must not be identical.
- Departure time must be a valid date-time.
- Load weight must be greater than zero.
- Sampling interval must be one of 10, 25, or 50.

Invalid requests should return meaningful HTTP error responses.

### 8. Error response format

The backend should return useful error messages that the frontend can display.

A suggested format is:

```json
{
  "detail": "Unable to generate routes for the selected locations."
}
```

Or:

```json
{
  "message": "Invalid sampling interval. Allowed values are 10, 25, and 50."
}
```

The integration layer should normalise backend errors into JavaScript `Error` objects so the existing dashboard error handling can display them.

### 9. Performance and reliability

The backend should:

- Avoid unnecessary repeated calls to external routing and weather providers.
- Handle external provider failures gracefully.
- Validate and normalise provider responses.
- Return consistent response structures.
- Handle unavailable forecast data without returning malformed objects.
- Use appropriate timeouts for external API calls.
- Avoid returning incomplete route alternatives as successful results unless the response contract explicitly supports partial results.

---

## Important Data Contract Rules

The following rules should be maintained throughout backend integration.

| Data | Expected format |
|---|---|
| Route IDs | Unique strings |
| Route distance | Miles |
| Route duration | Minutes |
| Coordinates in geometry | `[longitude, latitude]` |
| Checkpoint coordinates | Separate latitude and longitude |
| Temperature | Fahrenheit |
| Wind speed | Miles per hour |
| Precipitation probability | Percentage |
| Visibility | Miles |
| Departure and forecast times | ISO 8601 date-time strings |
| Risk levels | Uppercase enum values |
| Forecast hours | Numeric hours, including 0, 24, and 48 |

The backend should not change field names or units without updating the shared contract and frontend types.

---

## Testing

The frontend uses Jest and React Testing Library.

The tests cover:

- Journey form validation.
- Location autocomplete.
- Search debounce behaviour.
- Location selection.
- Keyboard navigation.
- Search errors and empty results.
- Route card rendering.
- Route selection.
- Recommended-route display.
- Checkpoint weather information.
- Forecast selection.
- Map rendering and route highlighting.
- Dashboard loading and error states.
- Dashboard-level integration between the form, route list, map, and checkpoint panel.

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

### Run tests for a specific file

```bash
npm test -- --runInBand src/features/route_planning/components/__tests__/location_autocomplete.test.tsx
```

### Current testing results

The completed frontend testing stage produced the following results:

| Metric | Result |
|---|---:|
| Test suites passed | 8 |
| Tests passed | 69 |
| Statement coverage | 98.86% |
| Branch coverage | 94.30% |
| Function coverage | 97.50% |
| Line coverage | 98.86% |

All eight test suites passed during the final verification.

These figures reflect the completed testing run and may change as the codebase evolves.

---

## Production Build

Before deploying, verify the application with the following commands.

### TypeScript validation

```bash
npx tsc --noEmit
```

### Production build

```bash
npm run build
```

### Start the production server locally

```bash
npm run start
```

The production build should complete without compilation or TypeScript errors.

---

## Current Limitations and Future Integration

The frontend is implemented and tested, but the full application is not yet connected to a live route-analysis backend.

The following items remain for the integration stage:

1. Implement the Django REST Framework route-analysis endpoint.
2. Connect the backend to a routing data provider.
3. Connect the backend to a weather data provider.
4. Implement route-risk assessment.
5. Implement the recommended-route selection logic.
6. Return the agreed route-analysis response structure.
7. Replace the frontend mock route service with an HTTP-based implementation.
8. Configure the frontend-to-backend connection.
9. Handle backend validation and provider errors.
10. Test the complete application using real route and weather data.

The frontend should remain responsible for user interaction and visualisation.

The backend should remain responsible for route generation, weather retrieval, risk calculations, and recommendations.

This separation keeps the application easier to maintain and allows the frontend and backend to be developed and tested independently.

---

## Development Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Creates an optimized production build |
| `npm run start` | Starts the production server |
| `npm run lint` | Runs ESLint |
| `npm test -- --runInBand` | Runs the Jest test suite |
| `npm run test:watch` | Runs Jest in watch mode |
| `npm run test:coverage` | Runs tests and generates coverage |

---

## Project Repository

GitHub:

https://github.com/Gloking-Glory/Weather-Aware-Truck-Routing

The `develop` branch contains the completed frontend implementation and testing work.

---

## Author

**Glory Ayanwola**

[LinkedIn](https://linkedin.com/in/ayanwola-glory) · [GitHub](https://github.com/Gloking-Glory) · [Email](mailto:ayanwolaglory@gmail.com)