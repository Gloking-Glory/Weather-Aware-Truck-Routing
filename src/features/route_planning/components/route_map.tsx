"use client";

import dynamic from "next/dynamic";

import { RouteMapProps } from "./types/props_types";

const LeafletRouteMap = dynamic(
  () => import("./leaflet_route_map"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center bg-slate-100 text-sm text-slate-500">
        Loading map...
      </div>
    ),
  }
);

export default function RouteMap(props: RouteMapProps) {
  return (
    <div className="h-[300px] w-full overflow-hidden rounded-xl border border-slate-200 sm:h-[320px]">
      <LeafletRouteMap {...props} />
    </div>
  );
}
