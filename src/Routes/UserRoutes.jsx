import Index from '../Pages/Index/Index';
import Cart from '../Pages/Cart/Cart';
import Orders from '../Pages/Orders/Orders';
import Chat from '../Pages/Chat/Chat';

// Rutas que solo puede ver un CLIENTE
export const USER_HOME = '/home';

export const userRoutes = [
  { path: '/home', component: Index },
  { path: '/cart', component: Cart },
  { path: '/orders', component: Orders },
  { path: '/chat', component: Chat },
];
