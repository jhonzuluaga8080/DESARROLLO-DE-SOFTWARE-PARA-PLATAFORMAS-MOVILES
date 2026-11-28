# ☕ CampusCafé — Proyecto final · Desarrollo de Software para Plataformas Móviles

App móvil (Ionic + React + Capacitor + Firebase) para pedir comida y bebidas en la cafetería del campus.
Tiene dos roles: **cliente** (ve el menú, arma el carrito, hace pedidos y chatea) y **administrador**
(gestiona productos, atiende pedidos y responde chats).

## 👥 Integrantes
| Integrante | Rama | Módulo |
|---|---|---|
| _Nombre 1_ | `feat/auth-roles-routes` | Login, registro, roles y rutas |
| _Nombre 2_ | `feat/catalog-cart` | Catálogo y carrito |
| _Nombre 3_ | `feat/orders-admin` | Pedidos y panel de administrador |
| _Nombre 4_ | `feat/chat-sensors` | Chat en tiempo real, mapa y sensores |

## 🔗 Enlaces
- **Repositorio Git:** _pegar aquí el enlace_
- **Prototipo (Lovable):** _pegar aquí el enlace_ (el prompt para generarlo está en `docs/PROMPT_LOVABLE.md`)
- **Documento de alcance y tecnologías:** [`docs/ALCANCE_Y_TECNOLOGIAS.md`](docs/ALCANCE_Y_TECNOLOGIAS.md)

## 🌐 APIs de backend consumidas
| API | Para qué se usa |
|---|---|
| **Firebase Authentication** | Registro e inicio de sesión reales (correo y contraseña) |
| **Cloud Firestore** | Usuarios y roles, productos, pedidos y chat (con escucha en tiempo real) |
| **Nominatim (OpenStreetMap) – reverse geocoding** `https://nominatim.openstreetmap.org/reverse` | Convierte las coordenadas del GPS en una dirección al hacer un pedido |
| **OpenStreetMap tiles** `https://tile.openstreetmap.org` | Mapas (Leaflet) para ver el lugar de entrega |

## 🚀 Cómo correr el proyecto
```bash
npm install
npm run dev          # abre http://localhost:5173
```
Otros comandos: `npm run build` · `npm run lint` · `npm test` (12 pruebas automáticas)

### 1) Configurar Firebase (usa un proyecto NUEVO)
1. [console.firebase.google.com](https://console.firebase.google.com) → crear proyecto → **Agregar app web `</>`** → copiar la config en `src/firebase/config.js`.
2. **Authentication** → Sign-in method → habilitar **Correo electrónico/contraseña**.
3. **Firestore Database** → Crear base de datos (modo producción).
4. Firestore → pestaña **Reglas** → pegar el contenido de [`firestore.rules`](firestore.rules) → **Publicar**.

### 2) Crear el usuario administrador
1. En la app, **regístrate** con el correo que será el admin.
2. Firebase Console → Firestore → colección `users` → abre el documento de ese usuario.
3. Cambia el campo `role` de `user` a `admin`. La app se actualiza sola (si no, cierra sesión y vuelve a entrar).
4. Como admin, en **Productos** pulsa **"Cargar productos de ejemplo"** para llenar el menú.

> Los usuarios que se registren después serán clientes. Las reglas impiden que alguien se asigne el rol admin.

### 3) Probar en un celular Android (para GPS, cámara, vibración y notificaciones)
```bash
npm install @capacitor/android
npm run build
npx cap add android
npx cap sync android
npx cap run android
```
Permisos en `android/app/src/main/AndroidManifest.xml` (dentro de `<manifest>`):
```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.VIBRATE" />
<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
```
Cada vez que cambies código: `npm run build && npx cap sync android`.

## 🧩 Qué hace cada rol
**Cliente:** menú con búsqueda y categorías · carrito · confirmar pedido (con ubicación GPS opcional) ·
seguimiento de pedidos en vivo · chat con la cafetería · perfil.

**Administrador:** pedidos en vivo (avanzar estado: pendiente → preparando → listo → entregado) ·
crear/editar/eliminar productos con foto · lista de chats y respuesta a clientes.

## 📚 Temas del curso aplicados
| Tema | Dónde |
|---|---|
| **React** | Componentes, hooks propios, Context API (`Context/`, `Hooks/`) |
| **Sensores** | Cámara (foto del producto), GPS (ubicación de entrega), vibración, notificaciones locales, estado de red |
| **Memoria** | Carrito guardado en el dispositivo (Dexie / IndexedDB), funciona sin internet |
| **Bases de datos** | Firestore (nube) + Dexie (local) |
| **Firebase** | Authentication + Firestore + reglas de seguridad |
| **Tiempo real** | Chat, pedidos y catálogo con `onSnapshot` (se actualizan sin recargar) |
| **Transacción de datos** | `runTransaction` al confirmar un pedido: valida y descuenta el stock, o no guarda nada |
| **Rutas y roles** | `Routes/AppRoutes`, `UserRoutes`, `AdminRoutes` |

## 🗂️ Estructura
```
src/
├─ Helpers/            helpers.js (funciones generales) · db.js (Dexie)
├─ Context/            AuthContext · ProductsContext · CartContext
├─ Hooks/              useFirebaseAuth · useProducts · useOrders · useChat · useChatThreads
│                      useNetwork · useGeolocation · useCamera · useHaptics · useNotifier · useOrderAlerts
├─ Routes/             AppRoutes · UserRoutes · AdminRoutes
├─ Components/
│  ├─ Index/           CardItem · OrderCard · ChatBox   (cada uno con su .module.scss)
│  └─ Shared/          Menu · PageLayout · MapView · OfflineBanner
├─ Pages/              Index (menú) · Login · Register · Cart · Orders · Chat · Profile
│                      AdminProducts · AdminProductForm · AdminOrders · AdminChats
│                      (cada página en su carpeta con .jsx y .module.scss)
├─ firebase/config.js
└─ theme/variables.css
```

## ⚠️ Limitaciones conocidas
- Las fotos de producto se guardan comprimidas dentro de Firestore (no se usa Firebase Storage).
- No hay notificaciones push con la app cerrada: los avisos son locales y llegan mientras la app está abierta.
- El stock no se devuelve si un pedido se cancela (no existe el estado "cancelado").
