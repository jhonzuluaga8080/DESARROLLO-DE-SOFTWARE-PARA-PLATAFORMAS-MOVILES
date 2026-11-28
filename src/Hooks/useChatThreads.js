import { useEffect, useState } from 'react';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from '../firebase/config';

// Lista de conversaciones (solo para el administrador), la más reciente primero
export const useChatThreads = () => {
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    return onSnapshot(
      query(collection(db, 'chats'), orderBy('updatedAt', 'desc')),
      (snap) => {
        setThreads(snap.docs.map((d) => ({ uid: d.id, ...d.data() })));
        setError(null);
        setLoading(false);
      },
      (e) => {
        setError(e.message);
        setLoading(false);
      }
    );
  }, []);

  return { threads, loading, error };
};
