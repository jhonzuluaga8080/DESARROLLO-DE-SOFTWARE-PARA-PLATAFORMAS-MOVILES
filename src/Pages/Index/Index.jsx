import { useState } from 'react';
import {
  IonButton, IonIcon, IonBadge, IonSearchbar, IonSegment, IonSegmentButton, IonLabel,
  IonSpinner, IonText, useIonToast,
} from '@ionic/react';
import { cartOutline } from 'ionicons/icons';
import PageLayout from '../../Components/Shared/PageLayout';
import OfflineBanner from '../../Components/Shared/OfflineBanner';
import CardItem from '../../Components/Index/CardItem';
import { useProductsContext } from '../../Context/ProductsContext';
import { useCart } from '../../Context/CartContext';
import { useNetwork } from '../../Hooks/useNetwork';
import { useHaptics } from '../../Hooks/useHaptics';
import { CATEGORIES } from '../../Helpers/helpers';
import styles from './Index.module.scss';

// Catálogo: búsqueda, filtro por categoría y botón para agregar al carrito
const Index = () => {
  const { products, loading, error } = useProductsContext();
  const { items, count, addItem } = useCart();
  const { isOnline } = useNetwork();
  const { vibrate } = useHaptics();
  const [present] = useIonToast();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('todos');

  const visibles = products.filter(
    (p) =>
      p.active &&
      (category === 'todos' || p.category === category) &&
      p.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  const handleAdd = async (product) => {
    const ok = await addItem(product);
    if (ok) {
      vibrate(60);
      present({ message: `${product.name} agregado al carrito`, duration: 1000, position: 'bottom' });
    } else {
      present({ message: 'No hay más unidades disponibles', duration: 1500, color: 'warning' });
    }
  };

  return (
    <PageLayout
      title="Menú"
      right={
        <IonButton routerLink="/cart">
          <IonIcon slot="icon-only" icon={cartOutline} />
          {count > 0 && <IonBadge color="light">{count}</IonBadge>}
        </IonButton>
      }
    >
      <OfflineBanner isOnline={isOnline} message="Sin conexión: verás el menú guardado, pero no podrás hacer pedidos." />

      <IonSearchbar value={search} debounce={250} placeholder="Buscar producto"
        onIonInput={(e) => setSearch(e.detail.value ?? '')} />

      <IonSegment scrollable value={category} onIonChange={(e) => setCategory(e.detail.value)}>
        <IonSegmentButton value="todos"><IonLabel>Todos</IonLabel></IonSegmentButton>
        {CATEGORIES.map((c) => (
          <IonSegmentButton key={c.value} value={c.value}>
            <IonLabel>{c.emoji} {c.value}</IonLabel>
          </IonSegmentButton>
        ))}
      </IonSegment>

      {loading && <div className="ion-text-center ion-padding"><IonSpinner name="crescent" /></div>}
      {error && <IonText color="danger"><p>{error}</p></IonText>}
      {!loading && !error && visibles.length === 0 && (
        <p className={styles.empty}>No hay productos para mostrar.</p>
      )}

      <div className={styles.grid}>
        {visibles.map((p) => (
          <CardItem
            key={p.id}
            product={p}
            inCart={items.find((i) => i.productId === p.id)?.qty ?? 0}
            onAdd={handleAdd}
          />
        ))}
      </div>
    </PageLayout>
  );
};

export default Index;
