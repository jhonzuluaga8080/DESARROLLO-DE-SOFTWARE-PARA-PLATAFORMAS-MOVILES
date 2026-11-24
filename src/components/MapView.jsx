import { useEffect } from 'react';
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import './MapView.css';

// Arreglo conocido: con Vite los íconos por defecto de Leaflet no cargan
L.Icon.Default.mergeOptions({ iconUrl: markerIcon, iconRetinaUrl: markerIcon2x, shadowUrl: markerShadow });

// Mantiene el mapa centrado en la posición actual
const RecenterMap = ({ position }) => {
  const map = useMap();
  useEffect(() => {
    map.setView([position.latitude, position.longitude]);
  }, [position]);
  return null;
};

// Ajusta el zoom para que se vean todos los puntos
const FitBounds = ({ points }) => {
  const map = useMap();
  const key = JSON.stringify(points);
  useEffect(() => {
    if (points.length === 0) return;
    if (points.length === 1) map.setView(points[0], 16);
    else map.fitBounds(points, { padding: [30, 30] });
  }, [key]);
  return null;
};

// Las páginas de Ionic se ocultan al navegar: este componente repinta el mapa al volver
const MapResizer = () => {
  const map = useMap();
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  return null;
};

// position: { latitude, longitude } → marcador + (si follow) el mapa lo sigue
// path:     [[lat, lng], ...]       → línea del recorrido
// markers:  [{ lat, lng, label }]   → otros marcadores (lugares cercanos)
// fit:      true → ajusta el zoom a todos los puntos
const MapView = ({ position = null, path = [], markers = [], fit = false }) => {
  const allPoints = [
    ...(position ? [[position.latitude, position.longitude]] : []),
    ...path,
    ...markers.map((m) => [m.lat, m.lng]),
  ];
  const center = allPoints[0] || [0, 0];

  return (
    <MapContainer center={center} zoom={17} className="map-container">
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
      <MapResizer />
      {fit ? <FitBounds points={allPoints} /> : position && <RecenterMap position={position} />}
      {position && <Marker position={[position.latitude, position.longitude]}><Popup>Tú estás aquí</Popup></Marker>}
      {markers.map((m, i) => (
        <Marker key={i} position={[m.lat, m.lng]}>
          <Popup>{m.label}</Popup>
        </Marker>
      ))}
      {path.length > 1 && <Polyline positions={path} />}
    </MapContainer>
  );
};

export default MapView;
