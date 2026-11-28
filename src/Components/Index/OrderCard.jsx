import { useState } from 'react';
import { IonCard, IonCardContent, IonBadge, IonButton } from '@ionic/react';
import MapView from '../Shared/MapView';
import { ORDER_STATUS, formatDateTime, formatPrice, nextStatus, nombreDeEmail } from '../../Helpers/helpers';
import styles from './OrderCard.module.scss';

// Tarjeta de un pedido. Con admin = true muestra el cliente y el botón para avanzar el estado.
const OrderCard = ({ order, admin = false, onNext }) => {
  const [showMap, setShowMap] = useState(false);
  const status = ORDER_STATUS[order.status] ?? { label: order.status, color: 'medium' };
  const next = nextStatus(order.status);

  return (
    <IonCard>
      <IonCardContent>
        <div className={styles.header}>
          <b>Pedido #{order.id.slice(-5).toUpperCase()}</b>
          <IonBadge color={status.color}>{status.label}</IonBadge>
        </div>
        <small>{formatDateTime(order.createdAt)}</small>
        {admin && <p>Cliente: {nombreDeEmail(order.userEmail)} ({order.userEmail})</p>}

        <ul className={styles.items}>
          {order.items.map((it) => (
            <li key={it.productId}>
              {it.qty} × {it.name} — {formatPrice(it.price * it.qty)}
            </li>
          ))}
        </ul>
        <div className={styles.total}>Total: {formatPrice(order.total)}</div>

        {order.note && <p>📝 {order.note}</p>}

        {order.location && (
          <>
            <p className={styles.address}>📍 {order.location.address ?? `${order.location.lat}, ${order.location.lng}`}</p>
            <IonButton size="small" fill="outline" onClick={() => setShowMap((v) => !v)}>
              {showMap ? 'Ocultar mapa' : 'Ver en el mapa'}
            </IonButton>
            {showMap && <MapView lat={order.location.lat} lng={order.location.lng} label="Lugar de entrega" />}
          </>
        )}

        {admin && next && (
          <IonButton expand="block" className="ion-margin-top" onClick={() => onNext(order)}>
            Marcar como "{ORDER_STATUS[next].label}"
          </IonButton>
        )}
      </IonCardContent>
    </IonCard>
  );
};

export default OrderCard;
