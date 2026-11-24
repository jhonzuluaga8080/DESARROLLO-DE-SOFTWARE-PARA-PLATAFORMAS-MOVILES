import { useEffect, useState } from 'react';
import { Device } from '@capacitor/device';

// Lee la batería cada `intervalMs`. level va de 0 a 1 (null si el dispositivo no lo informa)
export const useBattery = (intervalMs = 20000) => {
  const [level, setLevel] = useState(null);
  const [isCharging, setIsCharging] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const read = async () => {
      try {
        const info = await Device.getBatteryInfo();
        if (cancelled) return;
        setLevel(info.batteryLevel ?? null);
        setIsCharging(!!info.isCharging);
      } catch (e) {
        // sin información de batería
      }
    };

    read();
    const timer = setInterval(read, intervalMs);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [intervalMs]);

  return { level, isCharging };
};
