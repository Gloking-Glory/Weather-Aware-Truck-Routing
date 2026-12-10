"use client";

import { Fragment, useEffect, useMemo } from "react";
import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import L from "leaflet";

import type { LeafletRouteMapProps } from "./types/props_types";
import type { RouteAlternative } from "@/features/route_planning/types/route";
import type { RiskLevel } from "@/features/route_planning/types/weather";

const RISK_COLORS: Record<RiskLevel, string> = {
  LOW: "#16a34a",
  MODERATE: "#eab308",
  HIGH: "#f97316",
  SEVERE: "#dc2626",
  NO_TRAVEL: "#7f1d1d",
};

const UNASSESSED_COLOR = "#64748b";

function toLeafletPosition(
  coordinates: [longitude: number, latitude: number]
): [number, number] {
  return [coordinates[1], coordinates[0]];
}

function createMarkerIcon(label: string, color: string): L.DivIcon {
  return L.divIcon({
    className: "",
    html: `
      <div style="
        width: 30px;
        height: 30px;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 2px solid white;
        border-radius: 50%;
        background: ${color};
        color: white;
        font-size: 12px;
        font-weight: 700;
        box-shadow: 0 1px 5px rgba(0, 0, 0, 0.35);
      ">
        ${label}
      </div>
    `,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
}

function formatWeatherValue(
  value: number | null,
  unit: string
): string {
  return value === null ? "Unavailable" : `${value}${unit}`;
}

function FitSelectedRoute({ route }: { route: RouteAlternative }) {
  const map = useMap();

  useEffect(() => {
    const positions = route.geometry.coordinates.map(toLeafletPosition);

    if (positions.length > 0) {
      map.fitBounds(L.latLngBounds(positions), {
        padding: [40, 40],
        maxZoom: 10,
      });
    }
  }, [map, route]);

  return null;
}

export default function LeafletRouteMap({
  routes,
  selectedRouteId,
  origin,
  destination,
  selectedCheckpointIndex,
  onSelectCheckpoint,
}: LeafletRouteMapProps) {
  const selectedRoute =
    routes.find((route) => route.id === selectedRouteId) ?? routes[0];

  const originIcon = useMemo(
    () => createMarkerIcon("O", "#2563eb"),
    []
  );

  const destinationIcon = useMemo(
    () => createMarkerIcon("D", "#7c3aed"),
    []
  );

  const checkpointIcons = useMemo(() => {
    const icons = {} as Record<RiskLevel, L.DivIcon>;

    for (const [riskLevel, color] of Object.entries(RISK_COLORS) as [
      RiskLevel,
      string,
    ][]) {
      icons[riskLevel] = createMarkerIcon("•", color);
    }

    return icons;
  }, []);

  const unassessedCheckpointIcon = useMemo(
    () => createMarkerIcon("•", UNASSESSED_COLOR),
    []
  );

  if (!selectedRoute) {
    return null;
  }

  return (
    <MapContainer
      center={[origin.latitude, origin.longitude]}
      zoom={7}
      scrollWheelZoom
      className="h-full w-full"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <FitSelectedRoute route={selectedRoute} />

      {routes.map((route) => {
        const isSelected = route.id === selectedRouteId;

        return (
          <Fragment key={route.id}>
            {route.risk_segments.map((segment) => (
              <Polyline
                key={segment.id}
                positions={segment.geometry.coordinates.map(
                  toLeafletPosition
                )}
                pathOptions={{
                  color: segment.risk_level
                    ? RISK_COLORS[segment.risk_level]
                    : UNASSESSED_COLOR,
                  weight: isSelected ? 7 : 4,
                  opacity: isSelected ? 0.95 : 0.3,
                }}
              />
            ))}

            {route.checkpoints.map((checkpoint) => {
              const weather = checkpoint.weather;
              const riskLevel = checkpoint.risk_level;

              return (
                <Marker
                  key={checkpoint.checkpoint_index}
                  position={[checkpoint.latitude, checkpoint.longitude]}
                  icon={
                    isSelected &&
                    checkpoint.checkpoint_index === selectedCheckpointIndex
                      ? createMarkerIcon(
                          String(checkpoint.checkpoint_index + 1),
                          riskLevel
                            ? RISK_COLORS[riskLevel]
                            : UNASSESSED_COLOR
                        )
                      : riskLevel
                        ? checkpointIcons[riskLevel]
                        : unassessedCheckpointIcon
                  }
                  opacity={isSelected ? 1 : 0.45}
                  eventHandlers={
                    isSelected
                      ? {
                          click: () =>
                            onSelectCheckpoint(checkpoint.checkpoint_index),
                        }
                      : undefined
                  }
                >
                  <Popup>
                    <div>
                      <strong>{route.name}</strong>

                      <p>
                        Checkpoint {checkpoint.checkpoint_index + 1} —{" "}
                        {checkpoint.distance_miles.toFixed(1)} miles
                      </p>

                      <p>Risk: {riskLevel ?? "Unclassified"}</p>

                      <p>
                        Assessment: {checkpoint.risk_assessment_status}
                      </p>

                      {weather ? (
                        <>
                          <p>
                            Temperature:{" "}
                            {formatWeatherValue(
                              weather.temperature_f,
                              "°F"
                            )}
                          </p>

                          <p>
                            Wind:{" "}
                            {formatWeatherValue(
                              weather.wind_speed_mph,
                              " mph"
                            )}
                          </p>

                          <p>
                            Rainfall:{" "}
                            {formatWeatherValue(
                              weather.rainfall_inches,
                              " inches"
                            )}
                          </p>

                          <p>
                            Snowfall:{" "}
                            {formatWeatherValue(
                              weather.snowfall_inches,
                              " inches"
                            )}
                          </p>

                          <p>
                            Precipitation probability:{" "}
                            {formatWeatherValue(
                              weather.precipitation_probability_percent,
                              "%"
                            )}
                          </p>
                        </>
                      ) : (
                        <p>Weather data unavailable for this checkpoint.</p>
                      )}
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </Fragment>
        );
      })}

      <Marker
        position={[origin.latitude, origin.longitude]}
        icon={originIcon}
      >
        <Popup>
          <strong>Origin: {origin.name}</strong>
        </Popup>
      </Marker>

      <Marker
        position={[destination.latitude, destination.longitude]}
        icon={destinationIcon}
      >
        <Popup>
          <strong>Destination: {destination.name}</strong>
        </Popup>
      </Marker>
    </MapContainer>
  );
}
