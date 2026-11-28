// Funciones y constantes generales de la app

export const CATEGORIES = [
  { value: 'Bebidas', emoji: '☕' },
  { value: 'Comida', emoji: '🥪' },
  { value: 'Postres', emoji: '🍰' },
  { value: 'Snacks', emoji: '🍪' },
];

export const emojiOf = (category) => CATEGORIES.find((c) => c.value === category)?.emoji ?? '🍽️';

// Estados de un pedido, en orden
export const STATUS_FLOW = ['pendiente', 'preparando', 'listo', 'entregado'];

export const ORDER_STATUS = {
  pendiente: { label: 'Pendiente', color: 'warning' },
  preparando: { label: 'Preparando', color: 'primary' },
  listo: { label: 'Listo para recoger', color: 'success' },
  entregado: { label: 'Entregado', color: 'medium' },
};

export const nextStatus = (status) => STATUS_FLOW[STATUS_FLOW.indexOf(status) + 1] ?? null;

export const formatPrice = (n) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n ?? 0);

// Los Timestamp de Firestore se convierten a Date
export const toDate = (ts) => (ts?.toDate ? ts.toDate() : ts ? new Date(ts) : null);

export const formatDateTime = (ts) => {
  const d = toDate(ts);
  return d ? d.toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' }) : 'ahora';
};

export const nombreDeEmail = (email) => (email ? email.split('@')[0] : 'usuario');

// Traduce los códigos de error de Firebase a mensajes entendibles
export const mensajeErrorFirebase = (code) => {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Correo o contraseña incorrectos';
    case 'auth/email-already-in-use':
      return 'Ese correo ya está registrado';
    case 'auth/weak-password':
      return 'La contraseña debe tener mínimo 6 caracteres';
    case 'auth/invalid-email':
      return 'El correo no es válido';
    case 'auth/network-request-failed':
      return 'Sin conexión a internet';
    case 'permission-denied':
      return 'No tienes permiso para hacer esto (revisa las reglas de Firestore)';
    default:
      return 'Ocurrió un error, intenta de nuevo';
  }
};

// API externa (sin clave): Nominatim / OpenStreetMap → coordenadas a dirección
export const reverseGeocode = async (lat, lng) => {
  const params = new URLSearchParams({ format: 'jsonv2', lat, lon: lng, 'accept-language': 'es' });
  const res = await fetch(`https://nominatim.openstreetmap.org/reverse?${params}`);
  if (!res.ok) throw new Error(`Nominatim respondió ${res.status}`);
  const data = await res.json();
  return data.display_name ?? null;
};

// Productos de ejemplo para el botón "Cargar productos de ejemplo" del administrador
export const SEED_PRODUCTS = [
  { name: 'Café americano', description: 'Café negro recién hecho', price: 3500, stock: 30, category: 'Bebidas' },
  { name: 'Capuchino', description: 'Espresso con leche espumada', price: 5500, stock: 25, category: 'Bebidas' },
  { name: 'Jugo de mora', description: 'En agua o en leche', price: 4500, stock: 20, category: 'Bebidas' },
  { name: 'Sándwich de pollo', description: 'Pollo, queso y vegetales', price: 9000, stock: 15, category: 'Comida' },
  { name: 'Empanada', description: 'Empanada de carne', price: 3000, stock: 40, category: 'Comida' },
  { name: 'Brownie', description: 'Brownie de chocolate con nueces', price: 4500, stock: 12, category: 'Postres' },
  { name: 'Galletas de avena', description: 'Paquete x3', price: 2500, stock: 25, category: 'Snacks' },
];
