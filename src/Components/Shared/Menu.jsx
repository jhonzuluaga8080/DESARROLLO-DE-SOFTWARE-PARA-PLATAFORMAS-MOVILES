import {
  IonMenu, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonIcon, IonLabel,
  IonMenuToggle, IonBadge,
} from '@ionic/react';
import {
  storefrontOutline, cartOutline, receiptOutline, chatbubblesOutline, personOutline,
  logOutOutline, cubeOutline, listOutline,
} from 'ionicons/icons';
import { useAuth } from '../../Context/AuthContext';
import { useCart } from '../../Context/CartContext';
import styles from './Menu.module.scss';

const USER_ITEMS = [
  { path: '/home', label: 'Menú', icon: storefrontOutline },
  { path: '/cart', label: 'Carrito', icon: cartOutline },
  { path: '/orders', label: 'Mis pedidos', icon: receiptOutline },
  { path: '/chat', label: 'Chat con la cafetería', icon: chatbubblesOutline },
  { path: '/profile', label: 'Perfil', icon: personOutline },
];

const ADMIN_ITEMS = [
  { path: '/admin/orders', label: 'Pedidos', icon: listOutline },
  { path: '/admin/products', label: 'Productos', icon: cubeOutline },
  { path: '/admin/chats', label: 'Chats', icon: chatbubblesOutline },
  { path: '/profile', label: 'Perfil', icon: personOutline },
];

// Menú lateral: cambia según el rol del usuario
const Menu = () => {
  const { user, isAdmin, displayName, logout } = useAuth();
  const { count } = useCart();
  const items = isAdmin ? ADMIN_ITEMS : USER_ITEMS;

  return (
    <IonMenu contentId="main">
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>CampusCafé ☕</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        <div className={styles.user}>
          <b>{displayName}</b>
          <small>{user.email}</small>
          <div>
            <IonBadge color={isAdmin ? 'danger' : 'primary'}>{isAdmin ? 'Administrador' : 'Cliente'}</IonBadge>
          </div>
        </div>

        <IonList>
          {items.map((item) => (
            <IonMenuToggle key={item.path} autoHide={false}>
              <IonItem routerLink={item.path} routerDirection="root" lines="none">
                <IonIcon slot="start" icon={item.icon} />
                <IonLabel>{item.label}</IonLabel>
                {item.path === '/cart' && count > 0 && <IonBadge slot="end">{count}</IonBadge>}
              </IonItem>
            </IonMenuToggle>
          ))}

          <IonMenuToggle autoHide={false}>
            <IonItem button lines="none" onClick={logout}>
              <IonIcon slot="start" icon={logOutOutline} />
              <IonLabel>Cerrar sesión</IonLabel>
            </IonItem>
          </IonMenuToggle>
        </IonList>
      </IonContent>
    </IonMenu>
  );
};

export default Menu;
