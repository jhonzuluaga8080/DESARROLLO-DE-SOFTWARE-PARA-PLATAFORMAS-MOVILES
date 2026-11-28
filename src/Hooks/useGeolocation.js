import { useState } from 'react';
import { Geolocation } from '@capacitor/geolocation';

export const useGeolocation = () => {
  const [error, setError] = useState(null);

  // Devuelve { latitude, longitude, ... } o null si falla
  const getCurrentLocation = async () => {
    try {
      setError(null);
      try {
        await Geolocation.requestPermissions();
      } catch (e) {
        // en web no está implementado: se ignora
      }
      const pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: true });
      return pos.coords;
    } catch (err) {
      setError('No se pudo obtener tu ubicación. Activa el GPS y acepta el permiso.');
      return null;
    }
  };

  return { error, getCurrentLocation };
};
