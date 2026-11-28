import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonMenuButton, IonBackButton, IonContent, IonFooter,
} from '@ionic/react';
import styles from './PageLayout.module.scss';

// Estructura común de todas las páginas: barra superior (menú o botón volver) + contenido
const PageLayout = ({ title, back, right, footer, children }) => (
  <IonPage>
    <IonHeader>
      <IonToolbar color="primary">
        <IonButtons slot="start">{back ? <IonBackButton defaultHref={back} /> : <IonMenuButton />}</IonButtons>
        <IonTitle>{title}</IonTitle>
        {right && <IonButtons slot="end">{right}</IonButtons>}
      </IonToolbar>
    </IonHeader>

    <IonContent className="ion-padding">{children}</IonContent>

    {footer && <IonFooter className={styles.footer}>{footer}</IonFooter>}
  </IonPage>
);

export default PageLayout;
