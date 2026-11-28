import { createContext, useContext } from 'react';
import { useAuth } from './AuthContext';
import { useProducts } from '../Hooks/useProducts';

// Contexto 2: catálogo de productos compartido por todas las páginas
const ProductsContext = createContext(null);

export const ProductsProvider = ({ children }) => {
  const { user } = useAuth();
  const data = useProducts(!!user); // solo escucha Firestore cuando hay sesión
  return <ProductsContext.Provider value={data}>{children}</ProductsContext.Provider>;
};

export const useProductsContext = () => useContext(ProductsContext);
