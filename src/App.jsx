import { IonApp, IonRouterOutlet, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { Redirect, Route } from 'react-router-dom';

import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import '@ionic/react/css/padding.css';

import MapPage from './pages/MapPage';
import History from './pages/History';
import PhotoPage from './pages/PhotoPage';
import Places from './pages/Places';

setupIonicReact();

const App = () => (
  <IonApp>
    <IonReactRouter>
      <IonRouterOutlet>
        <Route exact path="/map" component={MapPage} />
        <Route exact path="/history" component={History} />
        <Route exact path="/photo" component={PhotoPage} />
        <Route exact path="/places" component={Places} />
        <Route exact path="/" render={() => <Redirect to="/map" />} />
      </IonRouterOutlet>
    </IonReactRouter>
  </IonApp>
);

export default App;
