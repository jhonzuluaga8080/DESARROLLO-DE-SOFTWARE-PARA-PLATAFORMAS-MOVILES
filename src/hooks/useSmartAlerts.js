import { useCallback, useEffect, useRef } from 'react';
import { LocalNotifications } from '@capacitor/local-notifications';
import { FAST_SPEED_KMH, LONG_STILL_SECONDS } from '../config';
import { formatDuration } from '../utils/geo';

// Envía notificaciones locales con "enfriamiento" (cooldown) para no repetirlas sin parar
export const useSmartAlerts = ({ tracking, speedKmh, secondsStill, isOnline }) => {
  const lastSent = useRef({});
  const wasOnline = useRef(isOnline);

  useEffect(() => {
    LocalNotifications.requestPermissions().catch(() => {});
  }, []);

  const notify = useCallback(async (key, body, cooldownMs = 60000) => {
    const now = Date.now();
    if (now - (lastSent.current[key] || 0) < cooldownMs) return;
    lastSent.current[key] = now;
    try {
      await LocalNotifications.schedule({
        notifications: [{ id: Math.floor(Math.random() * 1000000) + 1, title: 'Mapas', body }],
      });
    } catch (e) {
      console.log('No se pudo enviar la notificación', e);
    }
  }, []);

  // 1) Sin conexión (cuando se pierde)
  useEffect(() => {
    if (wasOnline.current && !isOnline) {
      notify('offline', 'Sin conexión: el mapa y la dirección no estarán disponibles. El recorrido se sigue guardando.', 300000);
    }
    wasOnline.current = isOnline;
  }, [isOnline, notify]);

  // 2) Mucho tiempo sin moverse
  useEffect(() => {
    if (tracking && secondsStill >= LONG_STILL_SECONDS) {
      notify('still', `Llevas ${formatDuration(secondsStill * 1000)} sin moverte.`, 120000);
    }
  }, [tracking, secondsStill, notify]);

  // 3) Movimiento muy rápido
  useEffect(() => {
    if (tracking && speedKmh > FAST_SPEED_KMH) {
      notify('fast', `Te estás moviendo muy rápido: ${Math.round(speedKmh)} km/h.`, 60000);
    }
  }, [tracking, speedKmh, notify]);

  return { notify };
};
