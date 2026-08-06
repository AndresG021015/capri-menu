import { collection, deleteDoc, doc, getDocs, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "../firebase";

const COLECCION = "evaluaciones";

// Una evaluación semanal:
// {
//   id, sucursal, encargado, semana ("2026-W01"), mes ("2026-01"),
//   evaluador, observacionesGenerales, respuestas, estado: "borrador" | "completa",
//   creadaEn, actualizadaEn
// }

export async function guardarEvaluacion(evaluacion) {
  const ref = doc(db, COLECCION, evaluacion.id);
  await setDoc(ref, {
    ...evaluacion,
    creadaEn: evaluacion.creadaEn ?? serverTimestamp(),
    actualizadaEn: serverTimestamp(),
  });
}

export async function eliminarEvaluacion(id) {
  await deleteDoc(doc(db, COLECCION, id));
}

export async function limpiarEvaluaciones() {
  const snapshot = await getDocs(collection(db, COLECCION));
  await Promise.all(snapshot.docs.map((docSnap) => deleteDoc(docSnap.ref)));
}

export function obtenerEvaluacionesDelMes(evaluaciones, mes, filtros = {}) {
  return evaluaciones.filter((ev) => {
    if (ev.mes !== mes) return false;
    if (filtros.sucursal && ev.sucursal !== filtros.sucursal) return false;
    if (filtros.encargado && ev.encargado !== filtros.encargado) return false;
    return true;
  });
}

export function obtenerMesesDisponibles(evaluaciones) {
  const meses = new Set(evaluaciones.map((ev) => ev.mes));
  return Array.from(meses).sort();
}

export function obtenerSucursales(evaluaciones) {
  const sucursales = new Set(evaluaciones.map((ev) => ev.sucursal).filter(Boolean));
  return Array.from(sucursales).sort();
}

export function obtenerEncargados(evaluaciones) {
  const encargados = new Set(evaluaciones.map((ev) => ev.encargado).filter(Boolean));
  return Array.from(encargados).sort();
}

export function generarId() {
  return `ev-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
