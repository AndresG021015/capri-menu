const STORAGE_KEY = "capri-evaluaciones";

// Una evaluación semanal:
// {
//   id, sucursal, encargado, semana ("2026-W01"), mes ("2026-01"),
//   evaluador, observacionesGenerales, respuestas, estado: "borrador" | "completa",
//   creadaEn, actualizadaEn
// }

export function obtenerEvaluaciones() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const datos = JSON.parse(raw);
    return Array.isArray(datos) ? datos : [];
  } catch {
    return [];
  }
}

export function guardarEvaluaciones(evaluaciones) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(evaluaciones));
}

export function guardarEvaluacion(evaluacion) {
  const evaluaciones = obtenerEvaluaciones();
  const indice = evaluaciones.findIndex((ev) => ev.id === evaluacion.id);
  const ahora = new Date().toISOString();

  if (indice >= 0) {
    evaluaciones[indice] = { ...evaluacion, actualizadaEn: ahora };
  } else {
    evaluaciones.push({ ...evaluacion, creadaEn: ahora, actualizadaEn: ahora });
  }

  guardarEvaluaciones(evaluaciones);
  return evaluaciones;
}

export function eliminarEvaluacion(id) {
  const evaluaciones = obtenerEvaluaciones().filter((ev) => ev.id !== id);
  guardarEvaluaciones(evaluaciones);
  return evaluaciones;
}

export function limpiarEvaluaciones() {
  localStorage.removeItem(STORAGE_KEY);
}

export function obtenerEvaluacionesDelMes(mes, filtros = {}) {
  return obtenerEvaluaciones().filter((ev) => {
    if (ev.mes !== mes) return false;
    if (filtros.sucursal && ev.sucursal !== filtros.sucursal) return false;
    if (filtros.encargado && ev.encargado !== filtros.encargado) return false;
    return true;
  });
}

export function obtenerMesesDisponibles() {
  const meses = new Set(obtenerEvaluaciones().map((ev) => ev.mes));
  return Array.from(meses).sort();
}

export function obtenerSucursales() {
  const sucursales = new Set(obtenerEvaluaciones().map((ev) => ev.sucursal).filter(Boolean));
  return Array.from(sucursales).sort();
}

export function obtenerEncargados() {
  const encargados = new Set(obtenerEvaluaciones().map((ev) => ev.encargado).filter(Boolean));
  return Array.from(encargados).sort();
}

export function generarId() {
  return `ev-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
