import { useEffect, useRef, useState } from 'react';
import { useGeolocation } from './useGeolocation';
import { saveSession } from '../services/trackingStorage';
import { distanciaMetros } from '../utils/geo';
import { MIN_STEP_METERS } from '../config';

// Graba un recorrido: puntos GPS, distancia, y lo guarda en un archivo JSON al detenerse
export const useTracker = () => {
  const { position, error, getCurrentLocation, startTracking, stopTracking } = useGeolocation();
  const [tracking, setTracking] = useState(false);
  const [path, setPath] = useState([]); // [{ lat, lng, time }]
  const [distance, setDistance] = useState(0);

  const session = useRef(null); // sesión en curso (null = no se está grabando)
  const starting = useRef(false);

  // Cada nueva posición del GPS se agrega al recorrido
  useEffect(() => {
    const s = session.current;
    if (!s || !position) return;

    const point = { lat: position.latitude, lng: position.longitude, time: Date.now() };
    const last = s.points[s.points.length - 1];
    if (last) {
      const d = distanciaMetros(last, point);
      if (d < MIN_STEP_METERS) return; // ruido del GPS
      s.distance += d;
    }
    s.points.push(point);
    setPath([...s.points]);
    setDistance(s.distance);
  }, [position]);

  // Devuelve true si empezó a grabar
  const start = async () => {
    if (session.current || starting.current) return false;
    starting.current = true;
    try {
      const first = await getCurrentLocation();
      if (!first) return false; // sin permiso o sin GPS

      const point = { lat: first.latitude, lng: first.longitude, time: Date.now() };
      session.current = { id: Date.now(), startedAt: new Date().toISOString(), points: [point], distance: 0 };
      setPath([point]);
      setDistance(0);
      setTracking(true);
      await startTracking();
      return true;
    } finally {
      starting.current = false;
    }
  };

  // reason: 'manual' | 'still' | 'battery'. Devuelve la sesión guardada
  const stop = async (reason = 'manual') => {
    const s = session.current;
    if (!s) return null;
    session.current = null;

    await stopTracking();
    setTracking(false);

    const finished = {
      id: s.id,
      startedAt: s.startedAt,
      endedAt: new Date().toISOString(),
      distance: Math.round(s.distance),
      reason,
      points: s.points,
    };
    try {
      await saveSession(finished); // → archivo JSON del día
    } catch (e) {
      console.log('No se pudo guardar el recorrido', e);
    }
    return finished;
  };

  const speedKmh = position?.speed ? position.speed * 3.6 : 0; // speed viene en m/s

  return { tracking, position, path, distance, speedKmh, error, getCurrentLocation, start, stop };
};
