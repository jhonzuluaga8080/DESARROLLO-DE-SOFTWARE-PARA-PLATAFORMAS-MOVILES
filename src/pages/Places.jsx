import { useState } from 'react';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent,
  IonSegment, IonSegmentButton, IonLabel, IonButton, IonList, IonItem, IonSpinner, IonText,
} from '@ionic/react';
import MapView from '../components/MapView';
import { useGeolocation } from '../hooks/useGeolocation';
import { useNetwork } from '../hooks/useNetwork';
import { searchPlaces } from '../services/opencage';
import { formatDistance } from '../utils/geo';

const CATEGORIAS = [
  ['restaurante', 'Restaurantes'],
  ['café', 'Cafés'],
  ['farmacia', 'Farmacias'],
  ['supermercado', 'Supermercados'],
  ['hospital', 'Hospitales'],
  ['banco', 'Bancos'],
  ['gasolinera', 'Gasolineras'],
];

// 8) Lugares cercanos con la API de OpenCage
const Places = () => {
  const { getCurrentLocation } = useGeolocation();
  const { isOnline } = useNetwork();
  const [categoria, setCategoria] = useState('restaurante');
  const [origen, setOrigen] = useState(null);
  const [lugares, setLugares] = useState([]);
  const [buscado, setBuscado] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const buscar = async () => {
    setError('');
    setCargando(true);
    try {
      const coords = await getCurrentLocation();
      if (!coords) throw new Error('No se pudo obtener tu ubicación');
      setOrigen({ latitude: coords.latitude, longitude: coords.longitude });
      setLugares(await searchPlaces(categoria, coords.latitude, coords.longitude));
      setBuscado(true);
    } catch (e) {
      setError(e.message);
    }
    setCargando(false);
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start"><IonBackButton defaultHref="/map" /></IonButtons>
          <IonTitle>Lugares cercanos</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        <IonSegment scrollable value={categoria} onIonChange={(e) => setCategoria(e.detail.value)}>
          {CATEGORIAS.map(([valor, texto]) => (
            <IonSegmentButton key={valor} value={valor}>
              <IonLabel>{texto}</IonLabel>
            </IonSegmentButton>
          ))}
        </IonSegment>

        <IonButton expand="block" className="ion-margin-top" disabled={!isOnline || cargando} onClick={buscar}>
          {cargando ? <IonSpinner name="crescent" /> : 'Buscar cerca de mí'}
        </IonButton>

        {!isOnline && <IonText color="warning"><p>Sin conexión: la búsqueda necesita internet.</p></IonText>}
        {error && <IonText color="danger"><p>{error}</p></IonText>}
        {buscado && lugares.length === 0 && !error && (
          <IonText color="medium"><p>No se encontraron lugares en 5 km. Prueba otra categoría.</p></IonText>
        )}

        {origen && lugares.length > 0 && isOnline && (
          <MapView
            position={origen}
            fit
            markers={lugares.map((l) => ({ lat: l.lat, lng: l.lng, label: `${l.name} (${formatDistance(l.distance)})` }))}
          />
        )}

        <IonList>
          {lugares.map((l, i) => (
            <IonItem key={i}>
              <IonLabel className="ion-text-wrap">
                <h2>{l.name}</h2>
                <p>{l.formatted}</p>
                <p><b>{formatDistance(l.distance)}</b></p>
              </IonLabel>
            </IonItem>
          ))}
        </IonList>
      </IonContent>
    </IonPage>
  );
};

export default Places;
