import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

export function LeafletMap({ lat = 33.7667, lng = 72.3609, waypoints = [], title = 'ARC Route', height = 300 }) {
  const mapRef = useRef(null);
  const instanceRef = useRef(null);

  useEffect(() => {
    if (!mapRef.current) return undefined;
    if (instanceRef.current) {
      instanceRef.current.remove();
      instanceRef.current = null;
    }

    const map = L.map(mapRef.current).setView([lat, lng], 13);
    instanceRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    const pin = L.circleMarker([lat, lng], {
      radius: 9,
      fillColor: '#E85D04',
      color: '#FFFFFF',
      weight: 2,
      fillOpacity: 1,
    }).addTo(map);
    pin.bindPopup(`<b>${title}</b><br/>Attock Run Club Start/Finish`);

    if (Array.isArray(waypoints) && waypoints.length > 1) {
      L.polyline(waypoints, { color: '#E85D04', weight: 4 }).addTo(map);
    }

    return () => {
      map.remove();
      instanceRef.current = null;
    };
  }, [lat, lng, title, waypoints]);

  const heightStyle = typeof height === 'number' ? `${height}px` : height;

  return (
    <div
      ref={mapRef}
      style={{
        width: '100%',
        height: heightStyle,
        borderRadius: 'var(--radius-card)',
        border: '1px solid var(--arc-border)',
        zIndex: 1,
      }}
    />
  );
}
