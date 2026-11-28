# CampusCafé — Alcance del sistema y tecnologías utilizadas

**Curso:** Desarrollo de Software para Plataformas Móviles · **Programa:** Ingenieria Informatica · **Integrante:** Jhon Dairon Zuluaga Hoyos

## 1. Descripción
CampusCafé es una aplicación móvil para que la comunidad del campus pida comida y bebidas en la cafetería sin hacer fila.
El cliente arma su pedido desde el celular y sigue su estado en vivo; el personal de la cafetería (administrador) recibe
los pedidos al instante, los atiende y se comunica con el cliente por chat.

**Problema que resuelve:** las filas y la falta de información sobre el estado de un pedido.

## 2. Alcance
### 2.1 Incluido
| Módulo | Funcionalidad |
|---|---|
| Autenticación | Registro e inicio de sesión reales con correo y contraseña; cierre de sesión |
| Roles | Cliente y administrador, con menú y rutas distintos para cada uno |
| Catálogo | Productos por categoría, búsqueda, stock visible, productos agotados u ocultos |
| Carrito | Agregar, cambiar cantidades y eliminar; se guarda en el dispositivo (sin internet) |
| Pedidos | Confirmación con **transacción** (valida y descuenta stock), nota, ubicación GPS opcional con dirección y mapa |
| Seguimiento | El cliente ve el estado de sus pedidos en tiempo real; recibe notificación al cambiar |
| Panel admin | Pedidos en vivo con cambio de estado · CRUD de productos con foto de cámara/galería · carga de productos de ejemplo |
| Chat | Conversación cliente ↔ administrador en tiempo real, con lista de chats para el admin |
| Sensores | Cámara, GPS, vibración, notificaciones locales, estado de red |

### 2.2 Fuera de alcance
Pagos en línea · notificaciones push con la app cerrada · cancelación de pedidos con devolución de stock ·
subida de imágenes a Firebase Storage · versión iOS probada · múltiples cafeterías.

## 3. Usuarios y permisos
| Rol | Puede | No puede |
|---|---|---|
| Cliente | Ver menú, hacer y ver **sus** pedidos, chatear con la cafetería | Ver pedidos ajenos, editar productos, cambiar estados |
| Administrador | Ver todos los pedidos y cambiar su estado, gestionar productos, responder chats | — |

Estos permisos se aplican en dos niveles: en la app (`Routes/`) y en el servidor (`firestore.rules`).

## 4. Arquitectura
```
 Páginas (Pages) ──usan──▶ Contextos (Auth · Products · Cart) ──usan──▶ Hooks ──▶ Firebase / Dexie / Capacitor
                                                                       └─ useFirebaseAuth, useProducts, useOrders,
                                                                          useChat, useNetwork, useGeolocation, ...
```
- **Presentación:** Ionic React + módulos SCSS por componente/página.
- **Estado global:** Context API (sesión y rol, catálogo, carrito).
- **Lógica de datos:** hooks personalizados (cada uno encapsula una integración).
- **Backend:** Firebase (BaaS) — Authentication y Cloud Firestore, protegido con reglas de seguridad.
- **Memoria local:** Dexie (IndexedDB) para el carrito.

## 5. Modelo de datos (Firestore)
| Colección | Campos principales |
|---|---|
| `users/{uid}` | `name`, `email`, `role` (`user`\|`admin`), `createdAt` |
| `products/{id}` | `name`, `description`, `price`, `stock`, `category`, `active`, `image` (dataUrl comprimida), `createdAt` |
| `orders/{id}` | `userId`, `userEmail`, `items[{productId,name,price,qty}]`, `total`, `status`, `location{lat,lng,address}`, `note`, `createdAt` |
| `chats/{uid}` | `userEmail`, `lastMessage`, `lastFrom`, `updatedAt` |
| `chats/{uid}/messages/{id}` | `text`, `from` (`user`\|`admin`), `createdAt` |

Local (Dexie): `cart` → `key` (`uid:productId`), `userId`, `productId`, `name`, `price`, `qty`.

**Estados de un pedido:** `pendiente → preparando → listo → entregado`.

## 6. Transacción de datos
Al confirmar un pedido, `runTransaction` (en `Hooks/useOrders.js`) hace de forma atómica:
1. Lee cada producto del carrito.
2. Verifica que exista, esté activo y tenga stock suficiente.
3. Descuenta el stock y crea el pedido con los **precios reales de la base de datos** (no los del dispositivo).

Si algo falla, no se guarda nada. Esto evita vender más unidades de las que hay cuando dos clientes piden a la vez.

## 7. Tecnologías
| Capa | Tecnología | Uso |
|---|---|---|
| Framework móvil | Ionic 8 + React 18 + Capacitor | Interfaz y acceso a funciones nativas |
| Navegación | react-router v5 + `@ionic/react-router` | Rutas públicas, de cliente y de administrador |
| Estilos | SCSS Modules + tema de Ionic | Un `.module.scss` por componente/página |
| Backend | Firebase Authentication · Cloud Firestore | Login real, base de datos, tiempo real |
| Base de datos local | Dexie (IndexedDB) + `dexie-react-hooks` | Carrito persistente |
| Mapas | Leaflet + react-leaflet + OpenStreetMap | Lugar de entrega |
| API externa | Nominatim (OpenStreetMap) | Coordenadas → dirección |
| Sensores | `@capacitor/camera` · `geolocation` · `haptics` · `network` · `local-notifications` | Ver sección 8 |
| Calidad | ESLint · Vitest + Testing Library | 12 pruebas (render por roles, carrito, transacción, chat) |
| Herramientas | Vite · Git · Lovable (prototipo) | Build, control de versiones, diseño |

## 8. Temas del curso aplicados
| Tema | Evidencia en el proyecto |
|---|---|
| React | Componentes funcionales, hooks (`useState`, `useEffect`, `useRef`), hooks personalizados, Context API |
| Sensores | Cámara (foto de producto) · GPS (ubicación de entrega) · vibración (al agregar, al enviar pedido, al recibir aviso) · notificaciones locales (nuevo pedido / estado cambiado) · red (deshabilita acciones sin internet) |
| Memoria | Carrito en IndexedDB que sobrevive al cierre de la app |
| Bases de datos | Firestore (nube) y Dexie (local) |
| Firebase | Authentication, Firestore, reglas de seguridad por rol |
| Tiempo real | `onSnapshot` en chat, pedidos, catálogo y perfil/rol |
| Rutas | `AppRoutes`, `UserRoutes`, `AdminRoutes` con protección por rol |
| API externa | Nominatim |

## 9. Seguridad
- Las contraseñas las gestiona Firebase Authentication (nunca se guardan en Firestore).
- Reglas de Firestore: el cliente solo lee sus pedidos; solo el admin edita productos y estados; nadie puede asignarse el rol admin;
  un cliente solo puede **disminuir** el stock (lo necesario para hacer un pedido); los mensajes tienen límite de 500 caracteres
  y el campo `from` se valida contra el rol real.
- El precio y el total del pedido se calculan dentro de la transacción con datos del servidor.

## 10. Pruebas
`npm test` ejecuta 12 pruebas automáticas: login sin sesión, catálogo por rol, productos ocultos/agotados, carrito con Dexie,
redirección de rutas por rol, y la lógica de la transacción (stock suficiente, insuficiente, producto oculto/inexistente) y del chat.
Las funciones de sensores (cámara, GPS, vibración, notificaciones) se verifican manualmente en un dispositivo Android.

## 11. Posibles mejoras
Notificaciones push (FCM), cancelación de pedidos con devolución de stock, pagos, historial de pedidos con filtros,
favoritos, soporte iOS, imágenes en Firebase Storage.
