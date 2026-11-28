import { useEffect, useState } from 'react';
import { collection, doc, onSnapshot, orderBy, query, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db } from '../firebase/config';

// Chat en tiempo real: chats/{uidCliente}  →  messages/{id}
// El cliente escribe en su propio chat y el administrador puede responder en cualquiera.
export const useChat = (threadUid, { asAdmin = false, email = '' } = {}) => {
  const [messages, setMessages] = useState([]);
  const [thread, setThread] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!threadUid) return;
    setLoading(true);

    const unsubMessages = onSnapshot(
      query(collection(db, 'chats', threadUid, 'messages'), orderBy('createdAt')),
      (snap) => {
        setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setError(null);
        setLoading(false);
      },
      (e) => {
        setError(e.message);
        setLoading(false);
      }
    );
    const unsubThread = onSnapshot(doc(db, 'chats', threadUid), (snap) => setThread(snap.exists() ? snap.data() : null), () => {});

    return () => {
      unsubMessages();
      unsubThread();
    };
  }, [threadUid]);

  const send = async (text) => {
    const clean = text.trim();
    if (!clean) return;

    const threadRef = doc(db, 'chats', threadUid);
    const summary = { lastMessage: clean, lastFrom: asAdmin ? 'admin' : 'user', updatedAt: serverTimestamp() };

    // Un batch guarda las dos cosas juntas: el mensaje y el resumen de la conversación
    const batch = writeBatch(db);
    batch.set(threadRef, asAdmin ? summary : { ...summary, userEmail: email }, { merge: true });
    batch.set(doc(collection(threadRef, 'messages')), {
      text: clean,
      from: asAdmin ? 'admin' : 'user',
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  };

  return { messages, thread, loading, error, send };
};
