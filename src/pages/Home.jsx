import { useState } from 'react';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonSearchbar, IonSpinner, IonButton, IonText,
} from '@ionic/react';
import { useGifSearch } from '../hooks/useGifSearch';
import './Home.css';

const Home = () => {
  const [query, setQuery] = useState('');
  const { gifs, total, loading, error, hasMore, loadMore } = useGifSearch(query);

  const buscando = query.trim() !== '';

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Buscador de GIFs</IonTitle>
        </IonToolbar>
        <IonToolbar>
          {/* debounce: espera 500 ms después de dejar de escribir antes de buscar */}
          <IonSearchbar
            value={query}
            debounce={500}
            placeholder="Busca un GIF (ej. smile)"
            onIonInput={(e) => setQuery(e.detail.value ?? '')}
          />
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        {!buscando && (
          <IonText color="medium">
            <p className="ion-text-center">Escribe algo arriba para buscar GIFs 🔎</p>
          </IonText>
        )}

        {error && <IonText color="danger"><p>{error}</p></IonText>}

        {buscando && !loading && !error && gifs.length === 0 && (
          <IonText color="medium">
            <p className="ion-text-center">No se encontraron GIFs para "{query.trim()}".</p>
          </IonText>
        )}

        {gifs.length > 0 && (
          <IonText color="medium"><p>{total.toLocaleString()} resultados</p></IonText>
        )}

        <div className="gif-grid">
          {gifs.map((gif) => (
            <a key={gif.id} href={gif.url} target="_blank" rel="noreferrer">
              <img src={gif.images.fixed_width.url} alt={gif.title} loading="lazy" />
            </a>
          ))}
        </div>

        {loading && (
          <div className="ion-text-center ion-padding">
            <IonSpinner name="crescent" />
          </div>
        )}

        {hasMore && !loading && (
          <IonButton expand="block" fill="outline" onClick={loadMore}>
            Cargar más
          </IonButton>
        )}

        {/* GIPHY exige mostrar su atribución */}
        <IonText color="medium">
          <p className="ion-text-center"><small>Powered by GIPHY</small></p>
        </IonText>
      </IonContent>
    </IonPage>
  );
};

export default Home;
