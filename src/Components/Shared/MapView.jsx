import { useEffect } from 'react';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import styles from './MapView.module.scss';

// Arreglo conocido: con Vite los íconos por defecto de Leaflet no cargan
L.Icon.Default.mergeOptions({ iconUrl: markerIcon, iconRetinaUrl: markerIcon2x, shadowUrl: markerShadow });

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

// Mapa con un solo marcador (OpenStreetMap)
const MapView = ({ lat, lng, label = 'Ubicación' }) => (
  <MapContainer center={[lat, lng]} zoom={16} className={styles.map}>
    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
    <MapResizer />
    <Marker position={[lat, lng]}>
      <Popup>{label}</Popup>
    </Marker>
  </MapContainer>
);

export default MapView;
