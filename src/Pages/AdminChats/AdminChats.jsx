import { IonList, IonItem, IonLabel, IonBadge, IonSpinner, IonText } from '@ionic/react';
import PageLayout from '../../Components/Shared/PageLayout';
import { useChatThreads } from '../../Hooks/useChatThreads';
import { formatDateTime } from '../../Helpers/helpers';
import styles from './AdminChats.module.scss';

// Administrador: conversaciones con los clientes (la más reciente primero)
const AdminChats = () => {
  const { threads, loading, error } = useChatThreads();

  return (
    <PageLayout title="Chats">
      {loading && <div className="ion-text-center ion-padding"><IonSpinner name="crescent" /></div>}
      {error && <IonText color="danger"><p>{error}</p></IonText>}
      {!loading && !error && threads.length === 0 && <p className={styles.empty}>Aún no hay conversaciones.</p>}

      <IonList>
        {threads.map((t) => (
          <IonItem key={t.uid} routerLink={`/admin/chats/${t.uid}`} detail>
            <IonLabel>
              <h2>{t.userEmail ?? 'Cliente'}</h2>
              <p>{t.lastFrom === 'admin' ? 'Tú: ' : ''}{t.lastMessage}</p>
              <small>{formatDateTime(t.updatedAt)}</small>
            </IonLabel>
            {t.lastFrom === 'user' && <IonBadge slot="end" color="danger">Nuevo</IonBadge>}
          </IonItem>
        ))}
      </IonList>
    </PageLayout>
  );
};

export default AdminChats;
