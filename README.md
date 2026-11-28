# Campus Reportes – Actividad 3

App móvil para reportar puntos del campus que necesitan atención (sendero bloqueado, zona inundada, luminaria dañada).
Cada reporte guarda ubicación, lectura del acelerómetro y clima (Open-Meteo) en Supabase.

**Stack (el más simple):** Vite + JavaScript + Leaflet + Supabase + Capacitor (runtime nativo de Ionic) con
plugins `@capacitor/geolocation` y `@capacitor/motion`. La UI es propia (tema oscuro, tarjetas, bottom-sheet), no los componentes por defecto de Ionic.

## 1. Configurar Supabase
1. Crea un proyecto en https://supabase.com.
2. En **SQL Editor** ejecuta el contenido de `supabase.sql` (crea la tabla `reportes` y las políticas RLS).
3. En **Authentication → Providers → Email**, para pruebas rápidas desactiva "Confirm email".
4. Copia `Project URL` y `anon key` (Settings → API).

## 2. Variables de entorno
```bash
cp .env.example .env
# edita .env con tu URL y anon key
```

## 3. Ejecutar
```bash
npm install
npm run dev        # navegador (ubicación funciona; acelerómetro solo en móvil)
```

## 4. Probar en Android
```bash
npm run build
npx cap add android
npx cap sync
npx cap open android    # ejecutar desde Android Studio
```
Agrega en `android/app/src/main/AndroidManifest.xml` (si no existen):
```xml
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
<uses-permission android:name="android.permission.INTERNET" />
```
Alternativa rápida: `npm run dev -- --host` y abrir la URL (HTTPS requerido para sensores en iOS/Android).

## Cómo cumple los requisitos
| Requisito | Dónde |
|---|---|
| Login y registro con Supabase | `renderAuth()` en `src/main.js` |
| Mapa Leaflet + marcadores desde Supabase + popup (categoría, descripción, fecha, temperatura) | `renderMain()`, `cargarReportes()`, `agregarMarcador()` |
| Botón Ubicarme (centra, marcador temporal, vuelve a consultar clima) | `ubicarme()` |
| Reporte en 3 pasos (ubicación, movimiento 3 s, categoría + descripción) | `abrirReporte()`, `capturarMovimiento()` |
| Open-Meteo: temperatura °C, humedad %, elevación | `src/api.js` |
| Guardar solo con datos completos, confirmación y marcador nuevo | `guardar()` |
| Reportes se recargan al reabrir (sesión persistente + consulta a Supabase) | `cargarReportes()` |
| Mensajes con **Reintentar** (permiso de ubicación, clima, guardado) | `toast()` |
| UI propia | `src/style.css` |

## Notas
- La tabla incluye una columna extra opcional `elevacion_m` para mostrar la elevación también en el popup del marcador.
- El acelerómetro se escucha 3 s, se guarda la última muestra válida y el listener se elimina al terminar.
