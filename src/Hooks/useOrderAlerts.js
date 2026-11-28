import { useEffect } from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useNotifier } from './useNotifier';
import { useHaptics } from './useHaptics';
import { ORDER_STATUS, formatPrice, nombreDeEmail } from '../Helpers/helpers';

// Avisos en tiempo real con notificación local + vibración:
//  - Administrador → "Nuevo pedido" cuando llega uno.
//  - Cliente → "Tu pedido cambió de estado" cuando el administrador lo actualiza.
export const useOrderAlerts = ({ uid, isAdmin }) => {
  const { notify } = useNotifier();
  const { vibrate } = useHaptics();

  useEffect(() => {
    if (!uid) return;
    const q = isAdmin ? collection(db, 'orders') : query(collection(db, 'orders'), where('userId', '==', uid));

    const known = {}; // último estado conocido de cada pedido
    let first = true;

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        snap.docChanges().forEach((change) => {
          const order = change.doc.data();
          const prev = known[change.doc.id];
          known[change.doc.id] = order.status;

          if (first || change.doc.metadata.hasPendingWrites) return; // carga inicial o cambio hecho en este mismo celular

          if (isAdmin && change.type === 'added') {
            notify('Nuevo pedido', `${nombreDeEmail(order.userEmail)} pidió ${formatPrice(order.total)}`);
            vibrate(300);
          }
          if (!isAdmin && change.type === 'modified' && prev !== undefined && prev !== order.status) {
            notify('Tu pedido cambió', `Estado: ${ORDER_STATUS[order.status]?.label ?? order.status}`);
            vibrate(300);
          }
        });
        first = false;
      },
      () => {}
    );

    return unsubscribe;
  }, [uid, isAdmin, notify, vibrate]);
};
