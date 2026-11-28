import { IonApp, setupIonicReact } from '@ionic/react';

import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import '@ionic/react/css/padding.css';

import Home from './pages/Home';

setupIonicReact();

const App = () => (
  <IonApp>
    <Home />
  </IonApp>
);

export default App;
