import { useState } from 'react';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent,
  IonButton, IonSpinner, IonText,
} from '@ionic/react';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { useCamera } from '../hooks/useCamera';
import { useGeolocation } from '../hooks/useGeolocation';
import { useNetwork } from '../hooks/useNetwork';
import { getAddress } from '../services/opencage';
import { addWatermark } from '../utils/watermark';

// 4) Foto con la ubicación actual como marca de agua
const PhotoPage = () => {
  const { takePhoto } = useCamera();
  const { getCurrentLocation } = useGeolocation();
  const { isOnline } = useNetwork();
  const [photo, setPhoto] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  const handleFoto = async () => {
    setError('');
    setMensaje('');
    setCargando(true);
    try {
      const original = await takePhoto();
      const coords = await getCurrentLocation();

      const lineas = [];
      if (coords) {
        lineas.push(`Lat ${coords.latitude.toFixed(6)}  Lng ${coords.longitude.toFixed(6)}`);
        if (isOnline) {
          try {
            lineas.push(await getAddress(coords.latitude, coords.longitude));
          } catch (e) {
            // sin dirección: igual se pone la marca con las coordenadas
          }
        }
      } else {
        lineas.push('Ubicación no disponible');
      }
      lineas.push(new Date().toLocaleString());

      setPhoto(await addWatermark(original, lineas));
    } catch (e) {
      setError(e.message || 'No se pudo tomar la foto');
    }
    setCargando(false);
  };

  const handleGuardar = async () => {
    try {
      const path = `photos/foto-${Date.now()}.jpg`;
      await Filesystem.writeFile({
        path,
        data: photo.split(',')[1], // base64 sin el encabezado "data:image/jpeg;base64,"
        directory: Directory.Data,
        recursive: true,
      });
      setMensaje(`Foto guardada en la app: ${path}`);
    } catch (e) {
      setError('No se pudo guardar: ' + (e.message || e));
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start"><IonBackButton defaultHref="/map" /></IonButtons>
          <IonTitle>Foto con ubicación</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        <IonButton expand="block" disabled={cargando} onClick={handleFoto}>
          {cargando ? <IonSpinner name="crescent" /> : 'Tomar foto'}
        </IonButton>

        {error && <IonText color="danger"><p>{error}</p></IonText>}
        {mensaje && <IonText color="success"><p>{mensaje}</p></IonText>}

        {photo && (
          <>
            <img src={photo} alt="foto con marca de agua" style={{ width: '100%', borderRadius: 8 }} />
            <IonButton expand="block" fill="outline" onClick={handleGuardar}>Guardar foto</IonButton>
          </>
        )}
      </IonContent>
    </IonPage>
  );
};

export default PhotoPage;
