import { useEffect, useState } from 'react';
import {
  collection, query, where, onSnapshot, doc, runTransaction, updateDoc, serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { toDate } from '../Helpers/helpers';

// Pedidos en tiempo real.  admin = true → todos los pedidos; si no → solo los del usuario.
export const useOrders = ({ uid, email, admin = false, listen = true }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(listen);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!listen || !uid) return;
    setLoading(true);
    const q = admin ? collection(db, 'orders') : query(collection(db, 'orders'), where('userId', '==', uid));
    return onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        // más recientes primero (los que aún no tienen fecha del servidor van arriba)
        const t = (o) => toDate(o.createdAt)?.getTime() ?? Number.MAX_SAFE_INTEGER;
        list.sort((a, b) => t(b) - t(a));
        setOrders(list);
        setError(null);
        setLoading(false);
      },
      (e) => {
        setError(e.message);
        setLoading(false);
      }
    );
  }, [uid, admin, listen]);

  // TRANSACCIÓN: revisa el stock de cada producto, lo descuenta y crea el pedido.
  // Si algo falla (por ejemplo, se acabó un producto) NO se guarda nada.
  const createOrder = async ({ items, location, note }) => {
    const orderRef = doc(collection(db, 'orders'));

    await runTransaction(db, async (tx) => {
      // 1) Todas las lecturas primero
      const refs = items.map((i) => doc(db, 'products', i.productId));
      const snaps = await Promise.all(refs.map((r) => tx.get(r)));

      // 2) Validaciones con los datos reales del servidor
      const finalItems = snaps.map((snap, idx) => {
        const data = snap.data();
        const qty = items[idx].qty;
        if (!snap.exists() || !data.active) throw new Error('Un producto de tu carrito ya no está disponible');
        if (data.stock < qty) throw new Error(`Solo quedan ${data.stock} unidades de "${data.name}"`);
        return { productId: snap.id, name: data.name, price: data.price, qty, stock: data.stock };
      });

      // 3) Escrituras: descontar stock y crear el pedido
      finalItems.forEach((it, idx) => tx.update(refs[idx], { stock: it.stock - it.qty }));
      tx.set(orderRef, {
        userId: uid,
        userEmail: email,
        items: finalItems.map(({ productId, name, price, qty }) => ({ productId, name, price, qty })),
        total: finalItems.reduce((sum, it) => sum + it.price * it.qty, 0),
        status: 'pendiente',
        location: location ?? null,
        note: note ?? '',
        createdAt: serverTimestamp(),
      });
    });

    return orderRef.id;
  };

  const updateStatus = (orderId, status) => updateDoc(doc(db, 'orders', orderId), { status });

  return { orders, loading, error, createOrder, updateStatus };
};
