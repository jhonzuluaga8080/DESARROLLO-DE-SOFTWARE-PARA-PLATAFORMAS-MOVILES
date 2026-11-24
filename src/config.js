// Parámetros del comportamiento "inteligente". Cámbialos aquí para probar más fácil.
export const LOW_BATTERY = 0.15;        // 15 % → se detiene el seguimiento
export const STILL_STOP_SECONDS = 30;   // modo automático: detener tras N segundos quieto
export const LONG_STILL_SECONDS = 60;   // notificación "mucho tiempo sin moverte"
export const FAST_SPEED_KMH = 25;       // notificación "te mueves muy rápido"
export const MIN_STEP_METERS = 2;       // ignora puntos GPS a menos de 2 m del anterior
