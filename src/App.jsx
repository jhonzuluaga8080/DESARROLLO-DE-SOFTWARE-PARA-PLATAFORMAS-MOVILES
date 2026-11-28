import { IonApp, setupIonicReact } from '@ionic/react';
import AppRoutes from './Routes/AppRoutes';

setupIonicReact();

const App = () => (
  <IonApp>
    <AppRoutes />
  </IonApp>
);

export default App;
