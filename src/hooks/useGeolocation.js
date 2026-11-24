import { useEffect, useRef, useState } from 'react';
import { Geolocation } from '@capacitor/geolocation';

export const useGeolocation = () => {
  const [position, setPosition] = useState(null); // coords: latitude, longitude, speed, accuracy...
  const [error, setError] = useState(null);
  const watchId = useRef(null);

  const pedirPermiso = async () => {
    try {
      await Geolocation.requestPermissions();
    } catch (e) {
      // en web no está implementado: se ignora
    }
  };

  // Una sola lectura. Devuelve las coordenadas (o null si falla)
  const getCurrentLocation = async () => {
    try {
      setError(null);
      await pedirPermiso();
      const pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: true });
      setPosition(pos.coords);
      return pos.coords;
    } catch (err) {
      setError(err.message || String(err));
      return null;
    }
  };

  // Lecturas continuas
  const startTracking = async () => {
    if (watchId.current) return;
    try {
      await pedirPermiso();
      watchId.current = await Geolocation.watchPosition({ enableHighAccuracy: true }, (pos, err) => {
        if (err) {
          setError(err.message || String(err));
          return;
        }
        setPosition(pos.coords);
      });
    } catch (err) {
      setError(err.message || String(err));
    }
  };

  const stopTracking = async () => {
    if (watchId.current) {
      await Geolocation.clearWatch({ id: watchId.current });
      watchId.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopTracking();
    };
  }, []);

  return { position, error, getCurrentLocation, startTracking, stopTracking };
};
