import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';

const { db, calls } = vi.hoisted(() => ({
  db: { products: {} },
  calls: { updates: [], sets: [], batchSets: [], commits: 0 },
}));

vi.mock('../src/firebase/config', () => ({ db: {} }));
vi.mock('firebase/firestore', () => {
  const ref = (type, path) => ({ type, path });
  return {
    collection: (base, ...segs) => ref('collection', base?.path ? [base.path, ...segs].join('/') : segs.join('/')),
    doc: (base, ...segs) => (segs.length ? ref('doc', [base?.path, ...segs].filter(Boolean).join('/')) : ref('doc', `${base.path}/NEWID`)),
    query: (c) => c, where: () => ({}), orderBy: () => ({}),
    serverTimestamp: () => 'TS',
    onSnapshot: () => () => {},
    updateDoc: vi.fn(),
    writeBatch: () => ({
      set: (r, data, opts) => calls.batchSets.push({ path: r.path, data, opts }),
      commit: async () => { calls.commits += 1; },
    }),
    // transacción simulada: ejecuta la función con un "tx" que guarda lo que se escribe
    runTransaction: async (_db, fn) => {
      const staged = { updates: [], sets: [] };
      const tx = {
        get: async (r) => {
          const id = r.path.split('/')[1];
          const data = db.products[id];
          return { exists: () => data !== undefined, data: () => data, id };
        },
        update: (r, data) => staged.updates.push({ path: r.path, data }),
        set: (r, data) => staged.sets.push({ path: r.path, data }),
      };
      await fn(tx); // si lanza error, no se aplica nada
      calls.updates.push(...staged.updates);
      calls.sets.push(...staged.sets);
    },
  };
});

import { useOrders } from '../src/Hooks/useOrders';
import { useChat } from '../src/Hooks/useChat';

beforeEach(() => {
  db.products = {
    p1: { name: 'Café', price: 3500, stock: 5, active: true },
    p2: { name: 'Brownie', price: 4500, stock: 2, active: true },
    p3: { name: 'Oculto', price: 1000, stock: 9, active: false },
  };
  calls.updates = []; calls.sets = []; calls.batchSets = []; calls.commits = 0;
});

const orders = () => renderHook(() => useOrders({ uid: 'u1', email: 'ana@x.com', listen: false })).result.current;

describe('createOrder (transacción)', () => {
  it('descuenta stock, calcula el total con los precios de la BD y crea el pedido', async () => {
    const { createOrder } = orders();
    await createOrder({ items: [{ productId: 'p1', qty: 2 }, { productId: 'p2', qty: 1 }], location: null, note: 'sin azúcar' });

    expect(calls.updates).toEqual([
      { path: 'products/p1', data: { stock: 3 } },
      { path: 'products/p2', data: { stock: 1 } },
    ]);
    const order = calls.sets[0].data;
    expect(order.total).toBe(2 * 3500 + 4500);
    expect(order.status).toBe('pendiente');
    expect(order.userId).toBe('u1');
    expect(order.note).toBe('sin azúcar');
    expect(order.items).toEqual([
      { productId: 'p1', name: 'Café', price: 3500, qty: 2 },
      { productId: 'p2', name: 'Brownie', price: 4500, qty: 1 },
    ]);
  });

  it('si no alcanza el stock, falla y NO guarda nada', async () => {
    const { createOrder } = orders();
    await expect(createOrder({ items: [{ productId: 'p1', qty: 1 }, { productId: 'p2', qty: 3 }] }))
      .rejects.toThrow('Solo quedan 2 unidades de "Brownie"');
    expect(calls.updates).toHaveLength(0);
    expect(calls.sets).toHaveLength(0);
  });

  it('rechaza productos ocultos o que no existen', async () => {
    const { createOrder } = orders();
    await expect(createOrder({ items: [{ productId: 'p3', qty: 1 }] })).rejects.toThrow('ya no está disponible');
    await expect(createOrder({ items: [{ productId: 'nope', qty: 1 }] })).rejects.toThrow('ya no está disponible');
    expect(calls.sets).toHaveLength(0);
  });
});

describe('useChat.send', () => {
  it('cliente: guarda mensaje + resumen con su correo', async () => {
    const { result } = renderHook(() => useChat('u1', { asAdmin: false, email: 'ana@x.com' }));
    await act(async () => result.current.send('  Hola  '));
    const [thread, msg] = calls.batchSets;
    expect(thread.path).toBe('chats/u1');
    expect(thread.data).toMatchObject({ lastMessage: 'Hola', lastFrom: 'user', userEmail: 'ana@x.com' });
    expect(thread.opts).toEqual({ merge: true });
    expect(msg.path).toBe('chats/u1/messages/NEWID');
    expect(msg.data).toMatchObject({ text: 'Hola', from: 'user' });
    expect(calls.commits).toBe(1);
  });

  it('admin: responde como "admin" y no pisa el correo del cliente', async () => {
    const { result } = renderHook(() => useChat('u1', { asAdmin: true, email: 'chef@x.com' }));
    await act(async () => result.current.send('Listo en 5 min'));
    const [thread, msg] = calls.batchSets;
    expect(thread.data.lastFrom).toBe('admin');
    expect(thread.data.userEmail).toBeUndefined();
    expect(msg.data.from).toBe('admin');
  });

  it('no envía mensajes vacíos', async () => {
    const { result } = renderHook(() => useChat('u1', { email: 'a@x.com' }));
    await act(async () => result.current.send('   '));
    expect(calls.commits).toBe(0);
  });
});
