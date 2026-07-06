import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";

// Se suscribe en tiempo real a la colección de evaluaciones en Firestore,
// así que cualquier cambio guardado desde otro dispositivo llega aquí solo.
export function useEvaluaciones() {
  const [evaluaciones, setEvaluaciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "evaluaciones"),
      (snapshot) => {
        setEvaluaciones(snapshot.docs.map((docSnap) => docSnap.data()));
        setCargando(false);
        setError(null);
      },
      (err) => {
        setError(err.message);
        setCargando(false);
      }
    );

    return unsubscribe;
  }, []);

  return { evaluaciones, cargando, error };
}
