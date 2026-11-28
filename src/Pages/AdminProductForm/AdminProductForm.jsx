import { useEffect, useState } from 'react';
import { useHistory, useParams } from 'react-router-dom';
import {
  IonItem, IonInput, IonTextarea, IonSelect, IonSelectOption, IonToggle, IonButton, IonIcon,
  IonText, IonSpinner,
} from '@ionic/react';
import { cameraOutline } from 'ionicons/icons';
import PageLayout from '../../Components/Shared/PageLayout';
import { useProductsContext } from '../../Context/ProductsContext';
import { useCamera } from '../../Hooks/useCamera';
import { CATEGORIES } from '../../Helpers/helpers';
import styles from './AdminProductForm.module.scss';

// Una sola página para AGREGAR (/admin/products/new) y EDITAR (/admin/products/:id)
const AdminProductForm = () => {
  const history = useHistory();
  const { id } = useParams(); // "new" cuando se está agregando
  const editing = id !== 'new';
  const { products, addProduct, updateProduct } = useProductsContext();
  const { takePhoto } = useCamera();
  const product = editing ? products.find((p) => p.id === id) : null;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0].value);
  const [active, setActive] = useState(true);
  const [image, setImage] = useState(null);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  // Al editar, rellena el formulario cuando el producto esté disponible
  useEffect(() => {
    if (product) {
      setName(product.name);
      setDescription(product.description ?? '');
      setPrice(String(product.price));
      setStock(String(product.stock));
      setCategory(product.category);
      setActive(product.active);
      setImage(product.image ?? null);
    }
  }, [product?.id]);

  // Sensor de cámara
  const handleFoto = async () => {
    try {
      setImage(await takePhoto());
    } catch (e) {
      // el usuario canceló: no es un error
    }
  };

  const handleGuardar = async () => {
    const priceNum = Number(price);
    const stockNum = Number(stock);
    if (!name.trim()) return setError('El nombre es obligatorio');
    if (!(priceNum > 0)) return setError('El precio debe ser mayor que 0');
    if (!Number.isInteger(stockNum) || stockNum < 0) return setError('El stock debe ser un número entero (0 o más)');

    setError('');
    setGuardando(true);
    const data = {
      name: name.trim(),
      description: description.trim(),
      price: priceNum,
      stock: stockNum,
      category,
      active,
      image,
    };
    try {
      if (editing) await updateProduct(id, data);
      else await addProduct(data);
      history.goBack();
    } catch (e) {
      setError('No se pudo guardar: ' + e.message);
      setGuardando(false);
    }
  };

  return (
    <PageLayout title={editing ? 'Editar producto' : 'Nuevo producto'} back="/admin/products">
      <IonItem>
        <IonInput label="Nombre" labelPlacement="floating" value={name} onIonInput={(e) => setName(e.detail.value ?? '')} />
      </IonItem>
      <IonItem>
        <IonTextarea label="Descripción" labelPlacement="floating" rows={2} value={description}
          onIonInput={(e) => setDescription(e.detail.value ?? '')} />
      </IonItem>
      <IonItem>
        <IonInput label="Precio (COP)" labelPlacement="floating" type="number" inputmode="numeric" value={price}
          onIonInput={(e) => setPrice(e.detail.value ?? '')} />
      </IonItem>
      <IonItem>
        <IonInput label="Stock (unidades)" labelPlacement="floating" type="number" inputmode="numeric" value={stock}
          onIonInput={(e) => setStock(e.detail.value ?? '')} />
      </IonItem>
      <IonItem>
        <IonSelect label="Categoría" labelPlacement="floating" value={category} onIonChange={(e) => setCategory(e.detail.value)}>
          {CATEGORIES.map((c) => (
            <IonSelectOption key={c.value} value={c.value}>{c.emoji} {c.value}</IonSelectOption>
          ))}
        </IonSelect>
      </IonItem>
      <IonItem>
        <IonToggle checked={active} onIonChange={(e) => setActive(e.detail.checked)}>Visible para los clientes</IonToggle>
      </IonItem>

      <IonButton expand="block" fill="outline" className="ion-margin-top" onClick={handleFoto}>
        <IonIcon slot="start" icon={cameraOutline} />
        {image ? 'Cambiar foto' : 'Agregar foto'}
      </IonButton>
      {image && <img className={styles.preview} src={image} alt="vista previa" />}

      {error && <IonText color="danger"><p>{error}</p></IonText>}

      <IonButton expand="block" className="ion-margin-top" disabled={guardando} onClick={handleGuardar}>
        {guardando ? <IonSpinner name="crescent" /> : 'Guardar'}
      </IonButton>
    </PageLayout>
  );
};

export default AdminProductForm;
