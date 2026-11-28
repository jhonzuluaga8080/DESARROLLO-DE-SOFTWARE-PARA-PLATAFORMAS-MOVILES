import AdminOrders from '../Pages/AdminOrders/AdminOrders';
import AdminProducts from '../Pages/AdminProducts/AdminProducts';
import AdminProductForm from '../Pages/AdminProductForm/AdminProductForm';
import AdminChats from '../Pages/AdminChats/AdminChats';
import Chat from '../Pages/Chat/Chat';

// Rutas que solo puede ver un ADMINISTRADOR
export const ADMIN_HOME = '/admin/orders';

export const adminRoutes = [
  { path: '/admin/orders', component: AdminOrders },
  { path: '/admin/products', component: AdminProducts },
  { path: '/admin/products/:id', component: AdminProductForm }, // :id puede ser "new"
  { path: '/admin/chats', component: AdminChats },
  { path: '/admin/chats/:uid', component: Chat },
];
