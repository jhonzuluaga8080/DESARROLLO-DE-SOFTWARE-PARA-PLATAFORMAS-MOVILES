import { useEffect, useState } from 'react';
import {
  collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc, writeBatch, serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { SEED_PRODUCTS } from '../Helpers/helpers';

// Catálogo de productos en tiempo real + CRUD (el CRUD solo lo permiten las reglas al admin)
export const useProducts = (enabled) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!enabled) {
      setProducts([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    return onSnapshot(
      collection(db, 'products'),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => a.name.localeCompare(b.name));
        setProducts(list);
        setError(null);
        setLoading(false);
      },
      (e) => {
        setError(e.message);
        setLoading(false);
      }
    );
  }, [enabled]);

  const addProduct = (data) => addDoc(collection(db, 'products'), { ...data, createdAt: serverTimestamp() });
  const updateProduct = (id, data) => updateDoc(doc(db, 'products', id), data);
  const deleteProduct = (id) => deleteDoc(doc(db, 'products', id));

  const seedProducts = async () => {
    const batch = writeBatch(db);
    SEED_PRODUCTS.forEach((p) =>
      batch.set(doc(collection(db, 'products')), { ...p, image: null, active: true, createdAt: serverTimestamp() })
    );
    await batch.commit();
  };

  return { products, loading, error, addProduct, updateProduct, deleteProduct, seedProducts };
};
