import { IonCard, IonButton, IonBadge } from '@ionic/react';
import { emojiOf, formatPrice } from '../../Helpers/helpers';
import styles from './CardItem.module.scss';

// Tarjeta de un producto del catálogo
const CardItem = ({ product, inCart = 0, onAdd }) => {
  const agotado = product.stock <= 0;
  const sinMas = inCart >= product.stock;

  return (
    <IonCard className={styles.card}>
      <div className={styles.image}>
        {product.image ? <img src={product.image} alt={product.name} /> : <span>{emojiOf(product.category)}</span>}
      </div>

      <div className={styles.body}>
        <h3>{product.name}</h3>
        <p>{product.description}</p>
        <span className={styles.price}>{formatPrice(product.price)}</span>
        {agotado ? <IonBadge color="danger">Agotado</IonBadge> : <small>Quedan {product.stock}</small>}
        <IonButton size="small" disabled={agotado || sinMas} onClick={() => onAdd(product)}>
          {inCart > 0 ? `Agregar (${inCart})` : 'Agregar'}
        </IonButton>
      </div>
    </IonCard>
  );
};

export default CardItem;
