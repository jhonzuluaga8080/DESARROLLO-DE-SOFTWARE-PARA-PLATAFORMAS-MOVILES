import { createContext, useContext } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import db from '../Helpers/db';
import { useAuth } from './AuthContext';

// Contexto 3: carrito de compras guardado en la memoria del dispositivo (Dexie / IndexedDB)
const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const uid = user?.uid;

  // useLiveQuery: la lista se actualiza sola cada vez que cambia la base de datos local
  const items = useLiveQuery(() => (uid ? db.cart.where('userId').equals(uid).toArray() : []), [uid]) ?? [];

  // Devuelve false si ya no hay más stock para agregar
  const addItem = async (product) => {
    const key = `${uid}:${product.id}`;
    const row = await db.cart.get(key);
    const qty = (row?.qty ?? 0) + 1;
    if (qty > product.stock) return false;

    if (row) await db.cart.update(key, { qty, name: product.name, price: product.price });
    else await db.cart.add({ key, userId: uid, productId: product.id, name: product.name, price: product.price, qty });
    return true;
  };

  const setQty = (key, qty) => (qty <= 0 ? db.cart.delete(key) : db.cart.update(key, { qty }));
  const removeItem = (key) => db.cart.delete(key);
  const clearCart = () => db.cart.where('userId').equals(uid).delete();

  const count = items.reduce((sum, i) => sum + i.qty, 0);
  const total = items.reduce((sum, i) => sum + i.qty * i.price, 0);

  return (
    <CartContext.Provider value={{ items, count, total, addItem, setQty, removeItem, clearCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
