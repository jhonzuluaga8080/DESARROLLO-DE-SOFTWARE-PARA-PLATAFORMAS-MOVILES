import { useState } from 'react';
import { IonSegment, IonSegmentButton, IonLabel, IonSpinner, IonText, useIonToast } from '@ionic/react';
import PageLayout from '../../Components/Shared/PageLayout';
import OrderCard from '../../Components/Index/OrderCard';
import { useAuth } from '../../Context/AuthContext';
import { useOrders } from '../../Hooks/useOrders';
import { nextStatus } from '../../Helpers/helpers';
import styles from './AdminOrders.module.scss';

// Administrador: todos los pedidos en tiempo real y botón para avanzar el estado
const AdminOrders = () => {
  const { user } = useAuth();
  const { orders, loading, error, updateStatus } = useOrders({ uid: user.uid, email: user.email, admin: true });
  const [filter, setFilter] = useState('activos');
  const [present] = useIonToast();

  const visibles = orders.filter((o) => (filter === 'activos' ? o.status !== 'entregado' : o.status === 'entregado'));

  const handleNext = async (order) => {
    try {
      await updateStatus(order.id, nextStatus(order.status));
    } catch (e) {
      present({ message: 'No se pudo actualizar: ' + e.message, duration: 2500, color: 'danger' });
    }
  };

  return (
    <PageLayout title="Pedidos">
      <IonSegment value={filter} onIonChange={(e) => setFilter(e.detail.value)}>
        <IonSegmentButton value="activos"><IonLabel>Activos</IonLabel></IonSegmentButton>
        <IonSegmentButton value="entregados"><IonLabel>Entregados</IonLabel></IonSegmentButton>
      </IonSegment>

      {loading && <div className="ion-text-center ion-padding"><IonSpinner name="crescent" /></div>}
      {error && <IonText color="danger"><p>{error}</p></IonText>}
      {!loading && !error && visibles.length === 0 && <p className={styles.empty}>No hay pedidos en esta lista.</p>}

      {visibles.map((o) => <OrderCard key={o.id} order={o} admin onNext={handleNext} />)}
    </PageLayout>
  );
};

export default AdminOrders;
