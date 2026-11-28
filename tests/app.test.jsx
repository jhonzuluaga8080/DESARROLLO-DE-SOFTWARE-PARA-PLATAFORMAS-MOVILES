import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent, cleanup, act } from '@testing-library/react';

// ---------- Firebase simulado (en memoria) ----------
const { store, authState } = vi.hoisted(() => ({
  store: { docs: {}, collections: {} },
  authState: { cb: null },
}));

vi.mock('../src/firebase/config', () => ({ auth: {}, db: {} }));

vi.mock('firebase/auth', () => ({
  onAuthStateChanged: (_auth, cb) => { authState.cb = cb; return () => {}; },
  signInWithEmailAndPassword: vi.fn(),
  createUserWithEmailAndPassword: vi.fn(),
  signOut: vi.fn(),
}));

vi.mock('firebase/firestore', () => {
  const ref = (type, path) => ({ type, path });
  return {
    collection: (base, ...segs) => ref('collection', base?.path ? [base.path, ...segs].join('/') : segs.join('/')),
    doc: (base, ...segs) => (segs.length ? ref('doc', [base?.path, ...segs].filter(Boolean).join('/')) : ref('doc', `${base.path}/auto`)),
    query: (c) => c,
    where: () => ({}),
    orderBy: () => ({}),
    serverTimestamp: () => null,
    onSnapshot: (r, next) => {
      if (r.type === 'doc') {
        const data = store.docs[r.path];
        next({ exists: () => data !== undefined, data: () => data, id: r.path.split('/').pop() });
      } else {
        const docs = (store.collections[r.path] ?? []).map((d) => ({
          id: d.id, data: () => d.data, metadata: { hasPendingWrites: false },
        }));
        next({ docs, docChanges: () => docs.map((d) => ({ type: 'added', doc: d })) });
      }
      return () => {};
    },
    setDoc: vi.fn(), addDoc: vi.fn(), updateDoc: vi.fn(), deleteDoc: vi.fn(),
    writeBatch: () => ({ set: vi.fn(), commit: vi.fn() }),
    runTransaction: vi.fn(),
  };
});

// ---------- Plugins de Capacitor simulados ----------
vi.mock('@capacitor/network', () => ({
  Network: { getStatus: async () => ({ connected: true, connectionType: 'wifi' }), addListener: async () => ({ remove() {} }) },
}));
vi.mock('@capacitor/local-notifications', () => ({
  LocalNotifications: { requestPermissions: async () => ({}), schedule: vi.fn() },
}));
vi.mock('@capacitor/haptics', () => ({ Haptics: { vibrate: vi.fn() } }));
vi.mock('@capacitor/geolocation', () => ({ Geolocation: {} }));
vi.mock('@capacitor/camera', () => ({ Camera: {}, CameraResultType: {}, CameraSource: {} }));

// los avisos (toast) necesitan los web components de Ionic: se simulan
vi.mock('@ionic/react', async (orig) => ({ ...(await orig()), useIonToast: () => [vi.fn()] }));

import App from '../src/App';
import { AuthProvider } from '../src/Context/AuthContext';
import { ProductsProvider } from '../src/Context/ProductsContext';
import { CartProvider } from '../src/Context/CartContext';

const renderApp = () =>
  render(
    <AuthProvider>
      <ProductsProvider>
        <CartProvider>
          <App />
        </CartProvider>
      </ProductsProvider>
    </AuthProvider>
  );

const loginAs = async (uid, email) => {
  await act(async () => authState.cb({ uid, email }));
};

beforeEach(() => {
  cleanup();
  window.history.pushState({}, '', '/');
  store.docs = {};
  store.collections = {
    products: [
      { id: 'p1', data: { name: 'Café americano', description: 'Negro', price: 3500, stock: 5, category: 'Bebidas', active: true, image: null } },
      { id: 'p2', data: { name: 'Producto oculto', description: '', price: 1000, stock: 5, category: 'Snacks', active: false, image: null } },
      { id: 'p3', data: { name: 'Brownie', description: '', price: 4500, stock: 0, category: 'Postres', active: true, image: null } },
    ],
    orders: [],
  };
});

describe('CampusCafé', () => {
  it('sin sesión muestra el Login', async () => {
    renderApp();
    await act(async () => authState.cb(null));
    expect(await screen.findByText('Entrar')).toBeInTheDocument();
    expect(screen.getByText('¿No tienes cuenta? Regístrate')).toBeInTheDocument();
  });

  it('cliente: ve el menú, solo productos activos, y agotados marcados', async () => {
    store.docs['users/u1'] = { name: 'Ana', email: 'ana@x.com', role: 'user' };
    renderApp();
    await loginAs('u1', 'ana@x.com');

    expect(await screen.findByText('Café americano')).toBeInTheDocument();
    expect(screen.queryByText('Producto oculto')).not.toBeInTheDocument(); // inactivo: no se ve
    expect(screen.getByText('Agotado')).toBeInTheDocument(); // Brownie sin stock
    expect(screen.getAllByText('Menú').length).toBeGreaterThan(0);
    expect(window.location.pathname).toBe('/home');
  });

  it('cliente: agregar al carrito actualiza el contador (Dexie)', async () => {
    store.docs['users/u1'] = { name: 'Ana', email: 'ana@x.com', role: 'user' };
    renderApp();
    await loginAs('u1', 'ana@x.com');
    await screen.findByText('Café americano');

    // hay 2 botones "Agregar": el del Brownie (agotado) está deshabilitado
    const habilitado = screen.getAllByText('Agregar').find((b) => !b.hasAttribute('disabled'));
    fireEvent.click(habilitado);
    // el botón pasa a "Agregar (1)" cuando el producto ya está en el carrito
    expect(await screen.findByText('Agregar (1)')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Agregar (1)'));
    expect(await screen.findByText('Agregar (2)')).toBeInTheDocument();
  });

  it('admin: entra a Pedidos y el menú muestra opciones de administrador', async () => {
    store.docs['users/a1'] = { name: 'Chef', email: 'chef@x.com', role: 'admin' };
    renderApp();
    await loginAs('a1', 'chef@x.com');

    await waitFor(() => expect(window.location.pathname).toBe('/admin/orders'));
    expect(await screen.findByText('No hay pedidos en esta lista.')).toBeInTheDocument();
    expect(screen.getByText('Productos')).toBeInTheDocument();
    expect(screen.getByText('Chats')).toBeInTheDocument();
    expect(screen.queryByText('Carrito')).not.toBeInTheDocument(); // opción solo de clientes
  });

  it('cliente que intenta entrar a una ruta de admin vuelve a su inicio', async () => {
    store.docs['users/u1'] = { name: 'Ana', email: 'ana@x.com', role: 'user' };
    window.history.pushState({}, '', '/admin/products');
    renderApp();
    await loginAs('u1', 'ana@x.com');
    await waitFor(() => expect(window.location.pathname).toBe('/home'));
  });

  it('admin ve la lista de productos con ocultos y agotados', async () => {
    store.docs['users/a1'] = { name: 'Chef', email: 'chef@x.com', role: 'admin' };
    window.history.pushState({}, '', '/admin/products');
    renderApp();
    await loginAs('a1', 'chef@x.com');
    expect(await screen.findByText('Producto oculto')).toBeInTheDocument();
    expect(screen.getByText('Oculto')).toBeInTheDocument();
    expect(screen.getByText('Agotado')).toBeInTheDocument();
  });
});
