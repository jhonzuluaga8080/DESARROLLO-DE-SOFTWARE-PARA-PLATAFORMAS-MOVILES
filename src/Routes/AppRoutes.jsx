import { IonRouterOutlet, IonSpinner } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { Redirect, Route } from 'react-router-dom';
import { useAuth } from '../Context/AuthContext';
import { useOrderAlerts } from '../Hooks/useOrderAlerts';
import Menu from '../Components/Shared/Menu';
import Login from '../Pages/Login/Login';
import Register from '../Pages/Register/Register';
import Profile from '../Pages/Profile/Profile';
import { userRoutes, USER_HOME } from './UserRoutes';
import { adminRoutes, ADMIN_HOME } from './AdminRoutes';

// Rutas de toda la app:
//  - Sin sesión → /login y /register
//  - Cliente    → UserRoutes
//  - Admin      → AdminRoutes
//  - Perfil     → cualquiera con sesión
const AppRoutes = () => {
  const { user, isAdmin, loading } = useAuth();

  // Notificaciones locales de pedidos (nuevo pedido / estado cambiado)
  useOrderAlerts({ uid: user?.uid, isAdmin });

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: 100 }}>
        <IonSpinner name="crescent" />
      </div>
    );
  }

  const home = isAdmin ? ADMIN_HOME : USER_HOME;

  // Protege una ruta: sin sesión → login; con rol equivocado → a su inicio
  const guard = (Page, allowed = true) => () => {
    if (!user) return <Redirect to="/login" />;
    if (!allowed) return <Redirect to={home} />;
    return <Page />;
  };
  const publica = (Page) => () => (user ? <Redirect to={home} /> : <Page />);

  return (
    <IonReactRouter>
      {user && <Menu />}
      <IonRouterOutlet id="main">
        <Route exact path="/login" render={publica(Login)} />
        <Route exact path="/register" render={publica(Register)} />

        {userRoutes.map((r) => (
          <Route key={r.path} exact path={r.path} render={guard(r.component, !isAdmin)} />
        ))}
        {adminRoutes.map((r) => (
          <Route key={r.path} exact path={r.path} render={guard(r.component, isAdmin)} />
        ))}

        <Route exact path="/profile" render={guard(Profile)} />
        <Route exact path="/" render={() => <Redirect to={user ? home : '/login'} />} />
      </IonRouterOutlet>
    </IonReactRouter>
  );
};

export default AppRoutes;
