# Plan de ramas de Git (aporte por integrante)

La rúbrica dice: **"se calificará el aporte de cada integrante en su respectiva rama"** y que las ramas deben quedar
**mezcladas en `main`**. Este plan reparte el proyecto en 4 módulos (si son 3 o 5 integrantes, junten o separen módulos).

> ⚠️ Los commits tienen que hacerlos ustedes: Git registra el autor de cada commit. Cada integrante debe trabajar
> y hacer commits **con su propio usuario** en su rama. El proyecto entregado es la base; cada quien debe entenderlo,
> probarlo y mejorarlo en su módulo (ideas abajo).

## Reparto sugerido
| Rama | Responsable | Archivos de su módulo | Ideas de mejora propias |
|---|---|---|---|
| `feat/auth-roles-routes` | _Integrante 1_ | `Hooks/useFirebaseAuth.js` · `Context/AuthContext.jsx` · `Routes/*` · `Pages/Login` · `Pages/Register` · `Pages/Profile` · `Components/Shared/Menu` · `Components/Shared/PageLayout` | Recuperar contraseña · editar nombre en el perfil · mejorar estilos del login |
| `feat/catalog-cart` | _Integrante 2_ | `Hooks/useProducts.js` · `Context/ProductsContext.jsx` · `Context/CartContext.jsx` · `Helpers/*` · `Pages/Index` · `Pages/Cart` · `Components/Index/CardItem` | Favoritos · ordenar por precio · pantalla de detalle del producto |
| `feat/orders-admin` | _Integrante 3_ | `Hooks/useOrders.js` · `Hooks/useOrderAlerts.js` · `Pages/Orders` · `Pages/AdminOrders` · `Pages/AdminProducts` · `Pages/AdminProductForm` · `Components/Index/OrderCard` | Estado "cancelado" que devuelva el stock · estadísticas de ventas del día |
| `feat/chat-sensors` | _Integrante 4_ | `Hooks/useChat.js` · `Hooks/useChatThreads.js` · `Pages/Chat` · `Pages/AdminChats` · `Components/Index/ChatBox` · `Hooks/useNetwork` · `useGeolocation` · `useCamera` · `useHaptics` · `useNotifier` · `Components/Shared/MapView` | Indicador "escribiendo…" · foto en el chat · mapa con ruta |

## Comandos
```bash
# 1. UNA persona crea el repositorio en GitHub y sube la base a main
git init
git add .
git commit -m "Proyecto base CampusCafé"
git branch -M main
git remote add origin <URL_DEL_REPO>
git push -u origin main

# 2. Cada integrante clona y crea SU rama
git clone <URL_DEL_REPO> && cd <carpeta>
npm install
git checkout -b feat/su-modulo        # usar el nombre de la tabla

# 3. Trabaja, y hace commits pequeños y descriptivos con su usuario
git add .
git commit -m "Agrega recuperación de contraseña"
git push -u origin feat/su-modulo

# 4. Cuando termina, abre un Pull Request hacia main en GitHub (otro integrante lo revisa) y lo mezcla.
#    Antes de mezclar, actualiza la rama para evitar conflictos:
git checkout main && git pull
git checkout feat/su-modulo && git merge main
```

## Buenas prácticas para que el aporte se vea
- Commits frecuentes y con mensajes claros (no un solo commit gigante al final).
- Cada integrante configura su identidad: `git config user.name "Nombre"` y `git config user.email "correo"`.
- No borrar las ramas después de mezclarlas (así el profesor ve el historial de cada una).
- Antes de entregar: todas las ramas mezcladas en `main`, `npm run build` sin errores y el `README.md` con integrantes,
  enlace al prototipo y APIs (ya está la plantilla).
