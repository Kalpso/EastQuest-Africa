import React, { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';

export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  title: string;
  subtitle?: string;
  color?: string;
  radiusMeters?: number;
}

interface MapLibreViewProps {
  markers: MapMarker[];
  routeCoordinates?: [number, number][]; // [lng, lat]
  center?: [number, number]; // [lng, lat]
  zoom?: number;
  heightClass?: string;
  onSelectMarker?: (id: string) => void;
  liteMode?: boolean;
}

export const MapLibreView: React.FC<MapLibreViewProps> = ({
  markers,
  routeCoordinates,
  center = [35.5, -0.5],
  zoom = 5.2,
  heightClass = 'h-80',
  onSelectMarker,
  liteMode = false,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const [mapFailed, setMapFailed] = useState(false);

  useEffect(() => {
    if (liteMode || !containerRef.current) return;

    let map: maplibregl.Map;
    try {
      map = new maplibregl.Map({
        container: containerRef.current,
        style: {
          version: 8,
          sources: {
            osm: {
              type: 'raster',
              tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
              tileSize: 256,
              attribution: '© OpenStreetMap contributors',
            },
          },
          layers: [
            {
              id: 'osm-tiles',
              type: 'raster',
              source: 'osm',
              minzoom: 0,
              maxzoom: 19,
            },
          ],
        },
        center,
        zoom,
      });

      map.addControl(new maplibregl.NavigationControl({ showCompass: true }), 'top-right');
      map.on('error', () => {
        // Keep silent if tile offline in hermetic preview
      });

      map.on('load', () => {
        if (routeCoordinates && routeCoordinates.length >= 2) {
          map.addSource('eq-route', {
            type: 'geojson',
            data: {
              type: 'Feature',
              properties: {},
              geometry: {
                type: 'LineString',
                coordinates: routeCoordinates,
              },
            },
          });
          map.addLayer({
            id: 'eq-route-line',
            type: 'line',
            source: 'eq-route',
            paint: {
              'line-color': '#D4A33A',
              'line-width': 3,
              'line-dasharray': [2, 2],
            },
          });
        }
      });

      mapRef.current = map;
    } catch {
      setMapFailed(true);
      return;
    }

    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, [liteMode, center[0], center[1], zoom]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    markers.slice(0, 60).forEach((m) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.ariaLabel = m.title;
      el.className =
        'w-4 h-4 rounded-full border-2 border-[#FAF8F3] shadow-md cursor-pointer transition-transform hover:scale-125';
      el.style.backgroundColor = m.color || '#1B4332';
      el.addEventListener('click', () => {
        onSelectMarker?.(m.id);
      });

      const popup = new maplibregl.Popup({ offset: 14 }).setHTML(
        `<div style="font-family:sans-serif;padding:2px 4px;">
          <strong style="font-size:12px;color:#1C1D1A;">${m.title}</strong>
          ${m.subtitle ? `<div style="font-size:11px;color:#555;margin-top:2px;">${m.subtitle}</div>` : ''}
        </div>`
      );

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([m.lng, m.lat])
        .setPopup(popup)
        .addTo(map);
      markersRef.current.push(marker);
    });
  }, [markers, onSelectMarker]);

  // Fallback topographic coordinate grid for Lite Mode or headless environments without WebGL
  if (liteMode || mapFailed) {
    const minLat = -10.5;
    const maxLat = 8.5;
    const minLng = 28.5;
    const maxLng = 42.0;

    return (
      <div
        className={`relative w-full ${heightClass} rounded-xl border border-white/10 bg-[#191C17] topo-bg overflow-hidden p-4`}
      >
        <div className="flex items-center justify-between text-xs font-stamp text-[#D4A33A]">
          <span>EAST AFRICA TOPOGRAPHIC GRID (OSM / LITE VECTOR)</span>
          <span>{markers.length} COORDINATES</span>
        </div>
        <svg viewBox="0 0 100 100" className="w-full h-[85%] mt-2">
          <line x1="0" y1="55" x2="100" y2="55" stroke="#D4A33A" strokeWidth="0.3" strokeDasharray="2 2" />
          <text x="2" y="53" fontSize="3" fill="#D4A33A">0° EQUATOR</text>
          {markers.slice(0, 35).map((m) => {
            const x = ((m.lng - minLng) / (maxLng - minLng)) * 90 + 5;
            const y = (1 - (m.lat - minLat) / (maxLat - minLat)) * 88 + 6;
            return (
              <g
                key={m.id}
                className="cursor-pointer"
                onClick={() => onSelectMarker?.(m.id)}
              >
                <circle
                  cx={Math.max(4, Math.min(96, x))}
                  cy={Math.max(4, Math.min(96, y))}
                  r="1.9"
                  fill={m.color || '#1B4332'}
                  stroke="#FAF8F3"
                  strokeWidth="0.5"
                />
                <title>{m.title}</title>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`w-full ${heightClass} rounded-xl overflow-hidden border border-white/10 bg-[#191C17]`}
    />
  );
};
