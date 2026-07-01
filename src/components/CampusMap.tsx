// src/components/CampusMap.tsx
import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { motion } from 'framer-motion';
import { MapPin, X } from 'lucide-react';
import { useStore } from '../store/useStore';
import { CAMPUS_PINS } from '../data/mockData';
import type { CampusPin } from '../types';

// Fix Leaflet default icon issue
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const CATEGORY_COLORS: Record<CampusPin['category'], string> = {
  academic: '#166534',
  hostel: '#d97706',
  facility: '#2563eb',
  food: '#dc2626',
  sports: '#7c3aed',
};

const createCustomIcon = (pin: CampusPin, isSelected: boolean) => {
  const color = CATEGORY_COLORS[pin.category];
  const size = isSelected ? 42 : 34;
  return L.divIcon({
    html: `
      <div style="
        width:${size}px;height:${size}px;
        background:${color};
        border:3px solid ${isSelected ? '#fbbf24' : 'white'};
        border-radius:50% 50% 50% 0;
        transform:rotate(-45deg);
        box-shadow:0 2px 8px rgba(0,0,0,0.3);
        display:flex;align-items:center;justify-content:center;
        transition:all 0.2s;
      ">
        <span style="transform:rotate(45deg);font-size:${isSelected ? 18 : 15}px;line-height:1;">${pin.icon}</span>
      </div>
    `,
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size],
  });
};

// TIET campus bounds (approximate)
const TIET_CENTER: [number, number] = [30.3502, 76.3602];
const TIET_BOUNDS = L.latLngBounds(
  [30.3465, 30.3560] as unknown as L.LatLngExpression,
  [76.3555, 76.3660] as unknown as L.LatLngExpression,
);
const BOUNDS: [[number, number], [number, number]] = [
  [30.3465, 76.3555],
  [30.3560, 76.3660],
];

function MapController() {
  const map = useMap();
  useEffect(() => {
    map.setMaxBounds(BOUNDS);
    map.on('drag', () => map.panInsideBounds(BOUNDS, { animate: false }));
  }, [map]);
  return null;
}

export default function CampusMap() {
  const { selectedLocationPin, setSelectedLocationPin } = useStore();

  const handlePinClick = (pinId: string) => {
    setSelectedLocationPin(selectedLocationPin === pinId ? null : pinId);
  };

  const categoryLabels: Record<CampusPin['category'], string> = {
    academic: '🏛 Academic',
    hostel: '🏠 Hostel',
    facility: '🏢 Facility',
    food: '🍽 Food & Shops',
    sports: '⚽ Sports',
  };

  return (
    <div>
      {/* Map */}
      <div className="rounded-xl overflow-hidden border" style={{ borderColor: 'var(--border)', height: '220px' }}>
        <MapContainer
          center={TIET_CENTER}
          zoom={16}
          minZoom={15}
          maxZoom={18}
          maxBounds={BOUNDS}
          maxBoundsViscosity={1.0}
          style={{ height: '100%', width: '100%' }}
          zoomControl={true}
          attributionControl={false}
        >
          <MapController />
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />
          {CAMPUS_PINS.map((pin) => (
            <Marker
              key={pin.id}
              position={[pin.lat, pin.lng]}
              icon={createCustomIcon(pin, selectedLocationPin === pin.id)}
              eventHandlers={{ click: () => handlePinClick(pin.id) }}
            >
              <Popup>
                <div style={{ minWidth: '160px' }}>
                  <p className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>{pin.icon} {pin.name}</p>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{pin.description}</p>
                  <span className="inline-block mt-2 text-[10px] font-bold px-2 py-0.5 rounded-full"
                    style={{ background: CATEGORY_COLORS[pin.category] + '22', color: CATEGORY_COLORS[pin.category] }}>
                    {categoryLabels[pin.category]}
                  </span>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Active filter chip */}
      {selectedLocationPin && (
        <motion.div
          className="mt-2 flex items-center gap-2 text-xs px-3 py-2 rounded-xl font-medium"
          style={{ background: 'var(--accent-light)', color: 'var(--accent-primary)' }}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
          <span className="flex-1">
            Showing: {CAMPUS_PINS.find((p) => p.id === selectedLocationPin)?.name}
          </span>
          <button onClick={() => setSelectedLocationPin(null)}>
            <X className="w-3.5 h-3.5" />
          </button>
        </motion.div>
      )}

      {/* Legend */}
      <div className="mt-3 grid grid-cols-2 gap-1">
        {Object.entries(categoryLabels).map(([cat, label]) => (
          <div key={cat} className="flex items-center gap-1.5 text-[10px]" style={{ color: 'var(--text-muted)' }}>
            <div className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ background: CATEGORY_COLORS[cat as CampusPin['category']] }} />
            {label}
          </div>
        ))}
      </div>

      <p className="text-[10px] mt-2 text-center" style={{ color: 'var(--text-muted)' }}>
        Tap a pin to filter feed by location · TIET Campus, Patiala
      </p>
    </div>
  );
}
