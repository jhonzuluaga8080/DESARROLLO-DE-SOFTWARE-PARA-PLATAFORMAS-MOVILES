import { useEffect, useState } from 'react';
import { Motion } from '@capacitor/motion';

// Mientras `enabled` sea true escucha el acelerómetro y calcula:
//   moving       → hubo movimiento en los últimos 3 segundos
//   secondsStill → segundos seguidos sin moverse
export const useMotionDetector = ({ enabled, threshold = 1.5, movingWindowMs = 3000 }) => {
  const [moving, setMoving] = useState(false);
  const [secondsStill, setSecondsStill] = useState(0);

  useEffect(() => {
    if (!enabled) {
      setMoving(false);
      setSecondsStill(0);
      return;
    }

    const enabledAt = Date.now();
    let lastMove = 0;
    let handle = null;
    let cancelled = false;

    Motion.addListener('accel', (event) => {
      const a = event.acceleration || {};
      const total = Math.abs(a.x || 0) + Math.abs(a.y || 0) + Math.abs(a.z || 0);
      if (total > threshold) lastMove = Date.now();
    })
      .then((h) => {
        if (cancelled) h.remove();
        else handle = h;
      })
      .catch(() => {});

    const timer = setInterval(() => {
      const now = Date.now();
      setMoving(now - lastMove < movingWindowMs);
      setSecondsStill(Math.floor((now - Math.max(lastMove, enabledAt)) / 1000));
    }, 1000);

    return () => {
      cancelled = true;
      handle?.remove();
      clearInterval(timer);
    };
  }, [enabled, threshold, movingWindowMs]);

  return { moving, secondsStill };
};
