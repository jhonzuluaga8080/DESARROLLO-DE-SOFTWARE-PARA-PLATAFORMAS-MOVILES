import Dexie from 'dexie';

// Base de datos LOCAL (IndexedDB): guarda el carrito aunque se cierre la app o no haya internet.
// key = "uidUsuario:idProducto" → cada usuario tiene su propio carrito en el dispositivo.
const db = new Dexie('CampusCafeDB');

db.version(1).stores({
  cart: 'key, userId',
});

export default db;
