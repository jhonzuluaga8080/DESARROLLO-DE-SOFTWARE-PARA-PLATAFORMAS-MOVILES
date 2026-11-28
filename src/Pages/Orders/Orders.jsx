import { IonSpinner, IonText } from '@ionic/react';
import PageLayout from '../../Components/Shared/PageLayout';
import OrderCard from '../../Components/Index/OrderCard';
import { useAuth } from '../../Context/AuthContext';
import { useOrders } from '../../Hooks/useOrders';
import styles from './Orders.module.scss';

// Pedidos del cliente. Se actualizan solos cuando el administrador cambia el estado.
const Orders = () => {
  const { user } = useAuth();
  const { orders, loading, error } = useOrders({ uid: user.uid, email: user.email });

  return (
    <PageLayout title="Mis pedidos">
      {loading && <div className="ion-text-center ion-padding"><IonSpinner name="crescent" /></div>}
      {error && <IonText color="danger"><p>{error}</p></IonText>}
      {!loading && !error && orders.length === 0 && <p className={styles.empty}>Aún no has hecho pedidos.</p>}
      {orders.map((o) => <OrderCard key={o.id} order={o} />)}
    </PageLayout>
  );
};

export default Orders;
