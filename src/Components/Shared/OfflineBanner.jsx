import { IonItem, IonIcon, IonLabel } from '@ionic/react';
import { cloudOfflineOutline } from 'ionicons/icons';

// Aviso que se muestra cuando no hay internet
const OfflineBanner = ({ isOnline, message = 'Sin conexión: algunas acciones están deshabilitadas.' }) => {
  if (isOnline) return null;
  return (
    <IonItem color="warning" lines="none">
      <IonIcon icon={cloudOfflineOutline} slot="start" />
      <IonLabel className="ion-text-wrap">{message}</IonLabel>
    </IonItem>
  );
};

export default OfflineBanner;
