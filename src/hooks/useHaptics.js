import { Haptics } from '@capacitor/haptics';

// Si el dispositivo no tiene vibrador, no pasa nada (no se rompe la app)
export const useHaptics = () => {
  const vibrate = async (duration = 300) => {
    try {
      await Haptics.vibrate({ duration });
    } catch (e) {
      console.log('Vibración no disponible');
    }
  };
  return { vibrate };
};
