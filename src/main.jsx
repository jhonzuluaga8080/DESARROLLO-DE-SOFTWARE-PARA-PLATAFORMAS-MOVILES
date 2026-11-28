import { createRoot } from 'react-dom/client';
import { defineCustomElements } from '@ionic/pwa-elements/loader';

import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import '@ionic/react/css/padding.css';
import './theme/variables.css';

import App from './App';
import { AuthProvider } from './Context/AuthContext';
import { ProductsProvider } from './Context/ProductsContext';
import { CartProvider } from './Context/CartContext';

// Permite probar la cámara en el navegador (en el celular no hace falta)
defineCustomElements(window);

// El orden importa: Products y Cart necesitan saber quién es el usuario (AuthProvider)
createRoot(document.getElementById('root')).render(
  <AuthProvider>
    <ProductsProvider>
      <CartProvider>
        <App />
      </CartProvider>
    </ProductsProvider>
  </AuthProvider>
);
