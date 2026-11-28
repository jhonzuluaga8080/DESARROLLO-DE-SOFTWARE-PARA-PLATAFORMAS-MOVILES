import { useCallback, useEffect } from 'react';
import { LocalNotifications } from '@capacitor/local-notifications';

// Notificaciones locales del dispositivo
export const useNotifier = () => {
  useEffect(() => {
    LocalNotifications.requestPermissions().catch(() => {});
  }, []);

  const notify = useCallback(async (title, body) => {
    try {
      await LocalNotifications.schedule({
        notifications: [{ id: Math.floor(Math.random() * 1000000) + 1, title, body }],
      });
    } catch (e) {
      console.log('No se pudo enviar la notificación', e);
    }
  }, []);

  return { notify };
};
