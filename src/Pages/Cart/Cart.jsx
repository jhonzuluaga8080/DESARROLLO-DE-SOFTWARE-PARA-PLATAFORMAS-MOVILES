import { useState } from 'react';
import { useHistory } from 'react-router-dom';
import {
  IonList, IonItem, IonLabel, IonButton, IonIcon, IonInput, IonText, IonSpinner, useIonToast,
} from '@ionic/react';
import { addOutline, removeOutline, trashOutline, locateOutline } from 'ionicons/icons';
import PageLayout from '../../Components/Shared/PageLayout';
import OfflineBanner from '../../Components/Shared/OfflineBanner';
import MapView from '../../Components/Shared/MapView';
import { useAuth } from '../../Context/AuthContext';
import { useCart } from '../../Context/CartContext';
import { useProductsContext } from '../../Context/ProductsContext';
import { useOrders } from '../../Hooks/useOrders';
import { useNetwork } from '../../Hooks/useNetwork';
import { useGeolocation } from '../../Hooks/useGeolocation';
import { useHaptics } from '../../Hooks/useHaptics';
import { formatPrice, reverseGeocode } from '../../Helpers/helpers';
import styles from './Cart.module.scss';

// Carrito + confirmación del pedido (transacción en Firestore)
const Cart = () => {
  const history = useHistory();
  const { user } = useAuth();
  const { items, total, setQty, removeItem, clearCart } = useCart();
  const { products } = useProductsContext();
  const { createOrder } = useOrders({ uid: user.uid, email: user.email, listen: false });
  const { isOnline } = useNetwork();
  const { getCurrentLocation, error: gpsError } = useGeolocation();
  const { vibrate } = useHaptics();
  const [present] = useIonToast();

  const [note, setNote] = useState('');
  const [location, setLocation] = useState(null); // { lat, lng, address }
  const [buscandoGps, setBuscandoGps] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  const stockDe = (productId) => products.find((p) => p.id === productId)?.stock ?? Infinity;

  // Sensor GPS + API externa (Nominatim) para obtener la dirección
  const handleUbicacion = async () => {
    setBuscandoGps(true);
    const coords = await getCurrentLocation();
    if (coords) {
      let address = null;
      try {
        address = await reverseGeocode(coords.latitude, coords.longitude);
      } catch (e) {
        // sin dirección: igual se guardan las coordenadas
      }
      setLocation({ lat: coords.latitude, lng: coords.longitude, address });
    }
    setBuscandoGps(false);
  };

  const handleConfirmar = async () => {
    setError('');
    setEnviando(true);
    try {
      await createOrder({
        items: items.map((i) => ({ productId: i.productId, qty: i.qty })),
        location,
        note: note.trim(),
      });
      await clearCart();
      vibrate(200);
      present({ message: '¡Pedido enviado!', duration: 1500, color: 'success' });
      history.push('/orders');
    } catch (e) {
      setError(e.message || 'No se pudo crear el pedido');
    }
    setEnviando(false);
  };

  return (
    <PageLayout title="Carrito">
      <OfflineBanner isOnline={isOnline} message="Sin conexión: tu carrito está guardado, pero no puedes confirmar el pedido." />

      {items.length === 0 ? (
        <>
          <p className={styles.empty}>Tu carrito está vacío.</p>
          <IonButton expand="block" routerLink="/home" routerDirection="root">Ver el menú</IonButton>
        </>
      ) : (
        <>
          <IonList>
            {items.map((i) => (
              <IonItem key={i.key}>
                <IonLabel>
                  <h2>{i.name}</h2>
                  <p>{formatPrice(i.price)} c/u</p>
                </IonLabel>
                <div className={styles.qty}>
                  <IonButton size="small" fill="outline" onClick={() => setQty(i.key, i.qty - 1)}>
                    <IonIcon slot="icon-only" icon={removeOutline} />
                  </IonButton>
                  <b>{i.qty}</b>
                  <IonButton size="small" fill="outline" disabled={i.qty >= stockDe(i.productId)}
                    onClick={() => setQty(i.key, i.qty + 1)}>
                    <IonIcon slot="icon-only" icon={addOutline} />
                  </IonButton>
                  <IonButton size="small" fill="clear" color="danger" onClick={() => removeItem(i.key)}>
                    <IonIcon slot="icon-only" icon={trashOutline} />
                  </IonButton>
                </div>
              </IonItem>
            ))}
          </IonList>

          <div className={styles.total}>
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>

          <IonItem>
            <IonInput label="Nota para la cafetería (opcional)" labelPlacement="floating" value={note}
              maxlength={120} onIonInput={(e) => setNote(e.detail.value ?? '')} />
          </IonItem>

          <IonButton expand="block" fill="outline" className="ion-margin-top" disabled={buscandoGps} onClick={handleUbicacion}>
            {buscandoGps ? <IonSpinner name="crescent" /> : <><IonIcon slot="start" icon={locateOutline} />Usar mi ubicación de entrega</>}
          </IonButton>
          {gpsError && <IonText color="danger"><p>{gpsError}</p></IonText>}
          {location && (
            <>
              <p className={styles.address}>📍 {location.address ?? `${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}`}</p>
              {isOnline && <MapView lat={location.lat} lng={location.lng} label="Entrega aquí" />}
            </>
          )}

          {error && <IonText color="danger"><p>{error}</p></IonText>}

          <IonButton expand="block" className="ion-margin-top" disabled={!isOnline || enviando} onClick={handleConfirmar}>
            {enviando ? <IonSpinner name="crescent" /> : 'Confirmar pedido'}
          </IonButton>
        </>
      )}
    </PageLayout>
  );
};

export default Cart;
