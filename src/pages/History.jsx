import { useEffect, useState } from 'react';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent,
  IonItem, IonLabel, IonList, IonSelect, IonSelectOption, IonText, useIonViewWillEnter,
} from '@ionic/react';
import MapView from '../components/MapView';
import { useNetwork } from '../hooks/useNetwork';
import { listDays, loadDay } from '../services/trackingStorage';
import { formatDistance, formatDuration } from '../utils/geo';

const MOTIVOS = { manual: 'Detenido a mano', still: 'Se detuvo por quedarse quieto', battery: 'Batería baja' };

const hora = (iso) => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const History = () => {
  const { isOnline } = useNetwork();
  const [days, setDays] = useState([]);
  const [day, setDay] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [selected, setSelected] = useState(null);
  const [version, setVersion] = useState(0); // fuerza recargar al volver a la página

  // Cada vez que se entra a la página se leen los días guardados
  useIonViewWillEnter(() => {
    listDays().then((d) => {
      setDays(d);
      setDay((actual) => (actual && d.includes(actual) ? actual : d[0] ?? null));
      setVersion((v) => v + 1);
    });
  });

  useEffect(() => {
    setSelected(null);
    if (!day) {
      setSessions([]);
      return;
    }
    loadDay(day).then(setSessions);
  }, [day, version]);

  const totalDistancia = sessions.reduce((sum, s) => sum + s.distance, 0);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start"><IonBackButton defaultHref="/map" /></IonButtons>
          <IonTitle>Historial</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        {days.length === 0 ? (
          <IonText color="medium"><p>Aún no hay recorridos guardados. Inicia y detén un seguimiento en el mapa.</p></IonText>
        ) : (
          <>
            <IonItem>
              <IonSelect label="Día" labelPlacement="floating" value={day} onIonChange={(e) => setDay(e.detail.value)}>
                {days.map((d) => <IonSelectOption key={d} value={d}>{d}</IonSelectOption>)}
              </IonSelect>
            </IonItem>

            <p>{sessions.length} recorrido(s) · Total: {formatDistance(totalDistancia)}</p>

            <IonList>
              {sessions.map((s) => (
                <IonItem key={s.id} button detail={false} color={selected?.id === s.id ? 'light' : undefined} onClick={() => setSelected(s)}>
                  <IonLabel className="ion-text-wrap">
                    <h2>{hora(s.startedAt)} → {hora(s.endedAt)}</h2>
                    <p>
                      {formatDistance(s.distance)} · {formatDuration(new Date(s.endedAt) - new Date(s.startedAt))} · {s.points.length} puntos
                    </p>
                    <p>{MOTIVOS[s.reason] ?? s.reason}</p>
                  </IonLabel>
                </IonItem>
              ))}
            </IonList>

            {selected &&
              (isOnline ? (
                <MapView key={selected.id} path={selected.points.map((p) => [p.lat, p.lng])} fit />
              ) : (
                <IonText color="medium"><p>Sin conexión: no se puede dibujar el mapa del recorrido.</p></IonText>
              ))}
          </>
        )}
      </IonContent>
    </IonPage>
  );
};

export default History;
