import { useState } from 'react';
import {
  IonList, IonItem, IonLabel, IonBadge, IonButton, IonIcon, IonFab, IonFabButton,
  IonAlert, IonSpinner, IonText, useIonToast,
} from '@ionic/react';
import { add, createOutline, trashOutline } from 'ionicons/icons';
import PageLayout from '../../Components/Shared/PageLayout';
import { useProductsContext } from '../../Context/ProductsContext';
import { emojiOf, formatPrice } from '../../Helpers/helpers';
import styles from './AdminProducts.module.scss';

// Administrador: lista de productos (editar, eliminar, agregar)
const AdminProducts = () => {
  const { products, loading, error, deleteProduct, seedProducts } = useProductsContext();
  const [aEliminar, setAEliminar] = useState(null);
  const [present] = useIonToast();

  const handleEliminar = async () => {
    try {
      await deleteProduct(aEliminar.id);
      present({ message: 'Producto eliminado', duration: 1200 });
    } catch (e) {
      present({ message: 'No se pudo eliminar: ' + e.message, duration: 2500, color: 'danger' });
    }
    setAEliminar(null);
  };

  const handleSeed = async () => {
    try {
      await seedProducts();
      present({ message: 'Productos de ejemplo cargados', duration: 1500, color: 'success' });
    } catch (e) {
      present({ message: 'No se pudo cargar: ' + e.message, duration: 2500, color: 'danger' });
    }
  };

  return (
    <PageLayout title="Productos">
      {loading && <div className="ion-text-center ion-padding"><IonSpinner name="crescent" /></div>}
      {error && <IonText color="danger"><p>{error}</p></IonText>}

      {!loading && !error && products.length === 0 && (
        <>
          <p className={styles.empty}>Todavía no hay productos.</p>
          <IonButton expand="block" onClick={handleSeed}>Cargar productos de ejemplo</IonButton>
        </>
      )}

      <IonList>
        {products.map((p) => (
          <IonItem key={p.id}>
            <div className={styles.thumb}>
              {p.image ? <img src={p.image} alt={p.name} /> : <span>{emojiOf(p.category)}</span>}
            </div>
            <IonLabel>
              <h2>{p.name}</h2>
              <p>{formatPrice(p.price)} · Stock: {p.stock}</p>
              {!p.active && <IonBadge color="medium">Oculto</IonBadge>}
              {p.stock <= 0 && <IonBadge color="danger">Agotado</IonBadge>}
            </IonLabel>
            <IonButton fill="clear" routerLink={`/admin/products/${p.id}`}>
              <IonIcon slot="icon-only" icon={createOutline} />
            </IonButton>
            <IonButton fill="clear" color="danger" onClick={() => setAEliminar(p)}>
              <IonIcon slot="icon-only" icon={trashOutline} />
            </IonButton>
          </IonItem>
        ))}
      </IonList>

      <IonFab slot="fixed" vertical="bottom" horizontal="end">
        <IonFabButton routerLink="/admin/products/new">
          <IonIcon icon={add} />
        </IonFabButton>
      </IonFab>

      <IonAlert
        isOpen={!!aEliminar}
        header="Eliminar producto"
        message={`¿Eliminar "${aEliminar?.name}"?`}
        buttons={[
          { text: 'Cancelar', role: 'cancel' },
          { text: 'Eliminar', role: 'destructive', handler: handleEliminar },
        ]}
        onDidDismiss={() => setAEliminar(null)}
      />
    </PageLayout>
  );
};

export default AdminProducts;
