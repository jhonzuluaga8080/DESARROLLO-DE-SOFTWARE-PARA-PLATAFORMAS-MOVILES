# Reto 08 – App de mapas con sensores (Ionic + React + Leaflet + Capacitor)

## 1. Clave de OpenCage (necesaria para dirección y lugares cercanos)
1. Crea una cuenta gratis en https://opencagedata.com y copia tu API key.
2. Copia `.env.example` como `.env` y pega tu clave:
```
VITE_OPENCAGE_KEY=tu_clave
```
3. Reinicia `npm run dev` después de crear/cambiar el `.env`.

## 2. Correr en el navegador (para ver la interfaz)
```
npm install
npm run dev
```

## 3. Correr en el celular Android (recomendado: GPS, acelerómetro, vibración, notificaciones)
```
npm install @capacitor/android
npm run build
npx cap add android
npx cap sync android
npx cap run android
```
Cada vez que cambies código: `npm run build && npx cap sync android`.

### Permisos – android/app/src/main/AndroidManifest.xml (dentro de <manifest>)
```
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.VIBRATE" />
<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
<uses-feature android:name="android.hardware.location.gps" />
```

## Qué hace cada ejemplo del reto
| # | Ejemplo | Dónde |
|---|---------|-------|
| 1 | Con internet: mapa y dirección. Sin internet: se oculta el mapa y se deshabilita la dirección | `MapPage.jsx`, `useNetwork.js` |
| 2 | Modo automático: inicia al detectar movimiento y se detiene al quedarse quieto | `useMotionDetector.js`, `MapPage.jsx` |
| 3 | Guarda cada recorrido en un JSON por día + página de historial | `trackingStorage.js`, `History.jsx` |
| 4 | Foto con ubicación (coordenadas, dirección y hora) como marca de agua | `PhotoPage.jsx`, `watermark.js` |
| 5 | Vibra al iniciar el seguimiento | `MapPage.jsx`, `useHaptics.js` |
| 6 | Detiene el seguimiento con batería baja (≤ 15 % y sin cargar) | `useBattery.js`, `MapPage.jsx` |
| 7 | Notificaciones: sin conexión · mucho tiempo quieto · movimiento rápido | `useSmartAlerts.js` |
| 8 | Lugares cercanos con OpenCage, ordenados por distancia, con mapa | `Places.jsx`, `opencage.js` |

Los valores (15 % batería, 30 s para auto-detener, 60 s "mucho tiempo quieto", 25 km/h "muy rápido")
están en `src/config.js`; cámbialos para probar más fácil.

## Archivos del historial
Se guardan en la carpeta privada de la app:  `tracking/tracking-AAAA-MM-DD.json`
```
[ { "id": 1761556500000, "startedAt": "...", "endedAt": "...", "distance": 420,
    "reason": "manual", "points": [ { "lat": 3.45, "lng": -76.53, "time": 1761556500000 } ] } ]
```
