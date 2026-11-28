import { useEffect, useState } from 'react';
import {
  onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut,
} from 'firebase/auth';
import { doc, onSnapshot, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import { mensajeErrorFirebase, nombreDeEmail } from '../Helpers/helpers';

// Toda la lógica de Firebase Auth + perfil (rol) del usuario
export const useFirebaseAuth = () => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null); // documento users/{uid}: { name, email, role }
  const [authReady, setAuthReady] = useState(false);
  const [profileFor, setProfileFor] = useState(null); // uid del que ya cargó el perfil

  // 1) Sesión: Firebase avisa cuando alguien inicia o cierra sesión
  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
  }, []);

  // 2) Perfil en tiempo real (si cambias el rol en Firestore, la app se actualiza sola)
  useEffect(() => {
    if (!user) {
      setProfile(null);
      setProfileFor(null);
      return;
    }
    return onSnapshot(
      doc(db, 'users', user.uid),
      (snap) => {
        setProfile(snap.exists() ? snap.data() : null);
        setProfileFor(user.uid);
      },
      () => {
        setProfile(null);
        setProfileFor(user.uid);
      }
    );
  }, [user?.uid]);

  const loading = !authReady || (!!user && profileFor !== user.uid);

  // Las funciones lanzan un Error con mensaje amigable; la página lo muestra
  const login = async (email, password) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (e) {
      throw new Error(mensajeErrorFirebase(e.code), { cause: e });
    }
  };

  const register = async (email, password, name) => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      // Todo usuario nuevo es "user". El rol "admin" se asigna a mano en Firestore.
      await setDoc(doc(db, 'users', cred.user.uid), {
        email,
        name: name || nombreDeEmail(email),
        role: 'user',
        createdAt: serverTimestamp(),
      });
    } catch (e) {
      throw new Error(mensajeErrorFirebase(e.code), { cause: e });
    }
  };

  const logout = () => signOut(auth);

  return { user, profile, loading, login, register, logout };
};
