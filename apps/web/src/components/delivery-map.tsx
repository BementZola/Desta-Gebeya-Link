'use client';

import dynamic from 'next/dynamic';
import { useMemo } from 'react';

/**
 * Leaflet must run client-side only, so the actual map is dynamically imported
 * with ssr disabled. Renders a marker at the agent's latest coordinates.
 */
const MapInner = dynamic(() => import('./delivery-map-inner'), {
  ssr: false,
  loading: () => <div className="flex h-72 items-center justify-center text-slate-400">Loading map…</div>,
});

export function DeliveryMap({ lat, lng }: { lat?: number | null; lng?: number | null }) {
  // Default to Addis Ababa if no coordinates yet.
  const position = useMemo<[number, number]>(
    () => [lat ?? 9.0108, lng ?? 38.7613],
    [lat, lng],
  );
  return (
    <div className="h-72 overflow-hidden rounded-lg border border-slate-200">
      <MapInner position={position} hasFix={lat != null && lng != null} />
    </div>
  );
}
