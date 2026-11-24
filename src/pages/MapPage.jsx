import { useEffect, useRef, useState } from 'react';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon, IonContent,
  IonChip, IonLabel, IonToggle, IonText, IonSpinner,
} from '@ionic/react';
import {
  timeOutline, cameraOutline, storefrontOutline, wifiOutline, cellularOutline,
  cloudOfflineOutline, batteryHalfOutline, batteryChargingOutline,
} from 'ionicons/icons';

import MapView from '../components/MapView';
import { useNetwork } from '../hooks/useNetwork';
import { useBattery } from '../hooks/useBattery';
import { useHaptics } from '../hooks/useHaptics';
import { useTracker } from '../hooks/useTracker';
import { useMotionDetector } from '../hooks/useMotionDetector';
import { useSmartAlerts } from '../hooks/useSmartAlerts';
import { getAddress } from '../services/opencage';
import { formatDistance } from '../utils/geo';
import { LOW_BATTERY, STILL_STOP_SECONDS } from '../config';

const MapPage = () => {
  const { isOnline, connectionType } = useNetwork();
  const { level, isCharging } = useBattery();
  const { vibrate } = useHaptics();
  const tracker = useTracker();
  const { tracking, position, path, distance, speedKmh, error } = tracker;

  const [autoMode, setAutoMode] = useState(false);
  const [address, setAddress] = useState(null);
  const [addressError, setAddressError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const startedAt = useRef(0);

  // Acelerómetro: activo mientras se graba o en modo automático
  const { moving, secondsStill } = useMotionDetector({ enabled: tracking || autoMode });
  // Notificaciones inteligentes (sin conexión, mucho tiempo quieto, muy rápido)
  const { notify } = useSmartAlerts({ tracking, speedKmh, secondsStill, isOnline });

  // Ubicación inicial para mostrar el mapa (solo si hay internet)
  useEffect(() => {
    if (isOnline && !position) tracker.getCurrentLocation();
  }, [isOnline]);

  const handleStart = async () => {
    setMensaje('');
    const ok = await tracker.start();
    if (ok) {
      startedAt.current = Date.now();
      vibrate(300); // 5) vibrar al iniciar
    }
  };

  const handleStop = async (reason = 'manual') => {
    const s = await tracker.stop(reason);
    if (s) setMensaje(`Recorrido guardado: ${formatDistance(s.distance)} · ${s.points.length} puntos`);
  };

  const handleAddress = async () => {
    setAddressError('');
    try {
      setAddress(await getAddress(position.latitude, position.longitude));
    } catch (e) {
      setAddressError(e.message);
    }
  };

  // 2) Modo automático: empieza a grabar al detectar movimiento...
  useEffect(() => {
    if (autoMode && !tracking && moving) handleStart();
  }, [autoMode, moving, tracking]);

  // ...y se detiene cuando lleva quieto un rato
  useEffect(() => {
    const yaPaso = Date.now() - startedAt.current > STILL_STOP_SECONDS * 1000;
    if (autoMode && tracking && secondsStill >= STILL_STOP_SECONDS && yaPaso) handleStop('still');
  }, [secondsStill]);

  // 6) Batería baja: detiene el seguimiento
  useEffect(() => {
    if (tracking && level !== null && level <= LOW_BATTERY && !isCharging) {
      handleStop('battery');
      notify('battery', 'Batería baja: se detuvo el seguimiento y se guardó tu recorrido.', 0);
    }
  }, [level, isCharging, tracking]);

  const redIcon = !isOnline ? cloudOfflineOutline : connectionType === 'wifi' ? wifiOutline : cellularOutline;

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Mapa</IonTitle>
          <IonButtons slot="end">
            <IonButton routerLink="/history"><IonIcon slot="icon-only" icon={timeOutline} /></IonButton>
            <IonButton routerLink="/photo"><IonIcon slot="icon-only" icon={cameraOutline} /></IonButton>
            <IonButton routerLink="/places"><IonIcon slot="icon-only" icon={storefrontOutline} /></IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        {/* Estado */}
        <div>
          <IonChip color={isOnline ? 'success' : 'danger'}>
            <IonIcon icon={redIcon} />
            <IonLabel>{isOnline ? `Conectado (${connectionType ?? '...'})` : 'Sin conexión'}</IonLabel>
          </IonChip>
          <IonChip color={level !== null && level <= LOW_BATTERY ? 'danger' : 'medium'}>
            <IonIcon icon={isCharging ? batteryChargingOutline : batteryHalfOutline} />
            <IonLabel>{level !== null ? `${Math.round(level * 100)}%` : 'Batería ?'}</IonLabel>
          </IonChip>
          <IonChip color={tracking ? 'danger' : 'medium'}>
            <IonLabel>{tracking ? '● Grabando' : 'Detenido'}</IonLabel>
          </IonChip>
          {(tracking || autoMode) && (
            <IonChip color={moving ? 'success' : 'warning'}>
              <IonLabel>{moving ? 'En movimiento' : `Quieto ${secondsStill}s`}</IonLabel>
            </IonChip>
          )}
        </div>

        {/* 1) Mapa solo con internet */}
        {isOnline ? (
          position ? (
            <MapView position={position} path={path.map((p) => [p.lat, p.lng])} />
          ) : (
            <div style={{ height: 320, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <IonSpinner name="crescent" />&nbsp;Obteniendo ubicación...
            </div>
          )
        ) : (
          <IonText color="medium">
            <p>Sin conexión: el mapa no se puede mostrar, pero el recorrido se sigue guardando.</p>
          </IonText>
        )}

        {position && (
          <p>
            Lat: {position.latitude.toFixed(6)} · Lng: {position.longitude.toFixed(6)}
            <br />
            Velocidad: {speedKmh.toFixed(1)} km/h
            {tracking && <> · Distancia: {formatDistance(distance)} · Puntos: {path.length}</>}
          </p>
        )}
        {address && <p><b>Dirección:</b> {address}</p>}
        {addressError && <IonText color="danger"><p>{addressError}</p></IonText>}
        {error && <IonText color="danger"><p>{error}</p></IonText>}
        {mensaje && <IonText color="success"><p>{mensaje}</p></IonText>}

        <IonButton expand="block" disabled={tracking} onClick={handleStart}>Iniciar seguimiento</IonButton>
        <IonButton expand="block" color="danger" disabled={!tracking} onClick={() => handleStop('manual')}>
          Detener y guardar
        </IonButton>
        <IonButton expand="block" fill="outline" disabled={!isOnline || !position} onClick={handleAddress}>
          Obtener dirección
        </IonButton>

        <IonToggle checked={autoMode} onIonChange={(e) => setAutoMode(e.detail.checked)} style={{ marginTop: 12 }}>
          Modo automático (inicia al moverte, se detiene al quedarte quieto)
        </IonToggle>
      </IonContent>
    </IonPage>
  );
};

export default MapPage;
