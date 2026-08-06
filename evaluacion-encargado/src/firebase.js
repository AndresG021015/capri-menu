import { initializeApp } from "firebase/app";
import { initializeFirestore } from "firebase/firestore";

// Claves públicas del proyecto Firebase (protegidas por las reglas de seguridad
// de Firestore, no por ocultar esta configuración).
const firebaseConfig = {
  apiKey: "AIzaSyB8p_M02bpsA009BmR5UbURV1JLvkneAxo",
  authDomain: "capri-evaluacion.firebaseapp.com",
  projectId: "capri-evaluacion",
  storageBucket: "capri-evaluacion.firebasestorage.app",
  messagingSenderId: "186615095505",
  appId: "1:186615095505:web:06defd432445de9351e5f0",
};

const app = initializeApp(firebaseConfig);

// autoDetectLongPolling: algunas redes (proxies corporativos, ciertos
// móviles) bloquean el streaming normal de Firestore; esto detecta el caso
// y cambia a long-polling automáticamente para que siga funcionando.
export const db = initializeFirestore(app, { experimentalAutoDetectLongPolling: true });
