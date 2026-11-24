import { distanciaMetros } from '../utils/geo';

const BASE_URL = 'https://api.opencagedata.com/geocode/v1/json';

// La clave va en el archivo .env (VITE_OPENCAGE_KEY), nunca escrita en el código
const getKey = () => {
  const key = import.meta.env.VITE_OPENCAGE_KEY;
  if (!key || key.startsWith('PEGA_AQUI')) {
    throw new Error('Falta la API key de OpenCage: crea el archivo .env con VITE_OPENCAGE_KEY=tu_clave y reinicia la app.');
  }
  return key;
};

const call = async (params) => {
  const url = `${BASE_URL}?${new URLSearchParams({ ...params, key: getKey() })}`;
  const response = await fetch(url);
  const data = await response.json();
  if (!response.ok) throw new Error(data?.status?.message || 'Error consultando OpenCage');
  return data;
};

// Coordenadas → dirección
export const getAddress = async (lat, lng) => {
  const data = await call({ q: `${lat},${lng}`, language: 'es', no_annotations: 1, limit: 1 });
  return data.results[0]?.formatted ?? 'Dirección no encontrada';
};

// Lugares cercanos: busca una categoría ("restaurante", "farmacia"...) dentro de un radio
// alrededor de la posición, y los ordena por distancia.
export const searchPlaces = async (query, lat, lng, radiusKm = 5) => {
  const dLat = radiusKm / 111;
  const dLng = dLat / Math.cos((lat * Math.PI) / 180);
  const bounds = `${lng - dLng},${lat - dLat},${lng + dLng},${lat + dLat}`; // minLng,minLat,maxLng,maxLat

  const data = await call({
    q: query,
    proximity: `${lat},${lng}`,
    bounds,
    limit: 20,
    language: 'es',
    no_annotations: 1,
  });

  return data.results
    .map((r) => {
      const type = r.components?._type;
      const name = (type && r.components[type]) || r.formatted.split(',')[0];
      const place = { name, formatted: r.formatted, lat: r.geometry.lat, lng: r.geometry.lng };
      return { ...place, distance: distanciaMetros({ lat, lng }, place) };
    })
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 10);
};
