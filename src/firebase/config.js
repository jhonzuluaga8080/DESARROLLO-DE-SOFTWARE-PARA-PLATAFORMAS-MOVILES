import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics } from "firebase/analytics";

// Pega aquí la config de tu app web (Firebase Console → Configuración del proyecto → Tus apps → Web)
const firebaseConfig = {
  apiKey: "AIzaSyAANFbGyxRXbnS34KwgtihXx0ZjwlgkKAI",
  authDomain: "proyecto-final-ba083.firebaseapp.com",
  projectId: "proyecto-final-ba083",
  storageBucket: "proyecto-final-ba083.firebasestorage.app",
  messagingSenderId: "676616915757",
  appId: "1:676616915757:web:2bbb2d884d619649a521a4",
  measurementId: "G-M85MVWXL8R"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
const analytics = getAnalytics(app);
