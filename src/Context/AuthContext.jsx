import { createContext, useContext } from 'react';
import { useFirebaseAuth } from '../Hooks/useFirebaseAuth';
import { nombreDeEmail } from '../Helpers/helpers';

// Contexto 1: sesión, perfil y rol del usuario
const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const auth = useFirebaseAuth();
  const isAdmin = auth.profile?.role === 'admin';
  const displayName = auth.profile?.name || nombreDeEmail(auth.user?.email);

  return <AuthContext.Provider value={{ ...auth, isAdmin, displayName }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
