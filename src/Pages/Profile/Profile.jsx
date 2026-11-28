import { IonList, IonItem, IonLabel, IonBadge, IonButton, IonIcon } from '@ionic/react';
import { logOutOutline, wifiOutline, cellularOutline, cloudOfflineOutline } from 'ionicons/icons';
import PageLayout from '../../Components/Shared/PageLayout';
import { useAuth } from '../../Context/AuthContext';
import { useNetwork } from '../../Hooks/useNetwork';
import styles from './Profile.module.scss';

const Profile = () => {
  const { user, displayName, isAdmin, logout } = useAuth();
  const { isOnline, connectionType } = useNetwork();
  const redIcon = !isOnline ? cloudOfflineOutline : connectionType === 'wifi' ? wifiOutline : cellularOutline;

  return (
    <PageLayout title="Perfil">
      <p className={styles.avatar}>{isAdmin ? '🧑‍🍳' : '🙂'}</p>

      <IonList>
        <IonItem>
          <IonLabel>
            <p>Nombre</p>
            <h2>{displayName}</h2>
          </IonLabel>
        </IonItem>
        <IonItem>
          <IonLabel>
            <p>Correo</p>
            <h2>{user.email}</h2>
          </IonLabel>
        </IonItem>
        <IonItem>
          <IonLabel>Rol</IonLabel>
          <IonBadge slot="end" color={isAdmin ? 'danger' : 'primary'}>{isAdmin ? 'Administrador' : 'Cliente'}</IonBadge>
        </IonItem>
        <IonItem>
          <IonIcon slot="start" icon={redIcon} />
          <IonLabel>Conexión</IonLabel>
          <IonBadge slot="end" color={isOnline ? 'success' : 'danger'}>
            {isOnline ? `En línea (${connectionType ?? '...'})` : 'Sin conexión'}
          </IonBadge>
        </IonItem>
      </IonList>

      <IonButton expand="block" color="danger" fill="outline" className="ion-margin-top" onClick={logout}>
        <IonIcon slot="start" icon={logOutOutline} />
        Cerrar sesión
      </IonButton>
    </PageLayout>
  );
};

export default Profile;
