'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { CATEGORIES } from '@/lib/constants';

// Dynamically import Leaflet to avoid SSR issues
const MapContainer = dynamic(
  () => import('react-leaflet').then(mod => mod.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic(
  () => import('react-leaflet').then(mod => mod.TileLayer),
  { ssr: false }
);
const Marker = dynamic(
  () => import('react-leaflet').then(mod => mod.Marker),
  { ssr: false }
);
const Popup = dynamic(
  () => import('react-leaflet').then(mod => mod.Popup),
  { ssr: false }
);

export default function MapPage() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    // Load leaflet CSS
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(link);

    // Fix default marker icon
    import('leaflet').then(L => {
      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });
      setMapReady(true);
    });

    // Fetch entries with locations
    fetch('/api/entries?limit=100')
      .then(res => res.json())
      .then(data => {
        const withLocation = (data.entries || []).filter(
          e => e.location && e.location.lat && e.location.lng
        );
        setEntries(withLocation);
        setLoading(false);
      })
      .catch(() => setLoading(false));

    return () => {
      document.head.removeChild(link);
    };
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">⊕ Map View</h1>
        <p className="page-subtitle">See your geotagged entries on a map</p>
      </div>

      {loading || !mapReady ? (
        <div className="loading-page">
          <div className="loading-spinner" />
          <p style={{ color: 'var(--text-muted)' }}>Loading map...</p>
        </div>
      ) : entries.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🗺️</div>
          <div className="empty-state-title">No geotagged entries yet</div>
          <div className="empty-state-desc">
            Add latitude and longitude to your restaurant and place entries to see them here
          </div>
          <Link href="/entry/new" className="btn btn-primary">+ Add Entry</Link>
        </div>
      ) : (
        <div style={{
          borderRadius: 'var(--radius-lg)',
          overflow: 'hidden',
          border: '1px solid var(--border-subtle)',
          height: 'calc(100vh - 200px)',
          minHeight: '400px',
        }}>
          <MapContainer
            center={[entries[0].location.lat, entries[0].location.lng]}
            zoom={4}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />
            {entries.map(entry => {
              const cat = CATEGORIES.find(c => c.slug === entry.category);
              return (
                <Marker
                  key={entry._id}
                  position={[entry.location.lat, entry.location.lng]}
                >
                  <Popup>
                    <div style={{ minWidth: '150px' }}>
                      <strong>{entry.title}</strong>
                      <br />
                      <span style={{ fontSize: '0.85rem', color: '#666' }}>
                        {cat?.icon} {cat?.name}
                      </span>
                      {entry.rating > 0 && (
                        <div>{'★'.repeat(entry.rating)}{'☆'.repeat(5 - entry.rating)}</div>
                      )}
                      {entry.location.name && (
                        <div style={{ fontSize: '0.8rem' }}>📍 {entry.location.name}</div>
                      )}
                      <a href={`/entry/${entry._id}`} style={{ fontSize: '0.85rem' }}>View →</a>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
        </div>
      )}
    </div>
  );
}
