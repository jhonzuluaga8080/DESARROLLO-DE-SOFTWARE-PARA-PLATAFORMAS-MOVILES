import { useState } from 'react';
import { IonPage, IonContent, IonItem, IonInput, IonButton, IonText, IonSpinner } from '@ionic/react';
import { useAuth } from '../../Context/AuthContext';
import styles from './Login.module.scss';

const Login = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleLogin = async () => {
    setError('');
    setCargando(true);
    try {
      await login(email.trim(), password);
      // al iniciar sesión, las rutas redirigen solas según el rol
    } catch (e) {
      setError(e.message);
      setCargando(false);
    }
  };

  return (
    <IonPage>
      <IonContent className="ion-padding">
        <div className={styles.wrapper}>
          <p className={styles.logo}>☕</p>
          <h1 className={styles.title}>CampusCafé</h1>

          <IonItem>
            <IonInput label="Correo" labelPlacement="floating" type="email" value={email}
              onIonInput={(e) => setEmail(e.detail.value ?? '')} />
          </IonItem>
          <IonItem>
            <IonInput label="Contraseña" labelPlacement="floating" type="password" value={password}
              onIonInput={(e) => setPassword(e.detail.value ?? '')} />
          </IonItem>

          {error && <IonText color="danger"><p>{error}</p></IonText>}

          <IonButton expand="block" className="ion-margin-top" disabled={cargando} onClick={handleLogin}>
            {cargando ? <IonSpinner name="crescent" /> : 'Entrar'}
          </IonButton>
          <IonButton expand="block" fill="clear" routerLink="/register">
            ¿No tienes cuenta? Regístrate
          </IonButton>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Login;
