import { CRITERIOS_INDEX } from "../data/criterios";
import { formatearPorcentaje } from "./calculos";
import { formatearSemana } from "./fechas";

const UMBRAL_FORTALEZA = 0.9;
const UMBRAL_OPORTUNIDAD = 0.7;

// Áreas con datos aplicables, separadas entre fuertes (>=90%) y débiles (<70%).
export function clasificarAreas(porArea) {
  const conDatos = porArea.filter((area) => area.puntosAplicables > 0);
  const fortalezas = conDatos.filter((area) => area.porcentaje >= UMBRAL_FORTALEZA);
  const oportunidades = conDatos
    .filter((area) => area.porcentaje < UMBRAL_OPORTUNIDAD)
    .sort((a, b) => a.porcentaje - b.porcentaje);
  return { fortalezas, oportunidades };
}

// Todos los criterios marcados "No" durante el mes, con su semana y observación.
export function recopilarCriteriosIncumplidos(evaluaciones) {
  const filas = [];

  evaluaciones
    .slice()
    .sort((a, b) => a.semana.localeCompare(b.semana))
    .forEach((ev) => {
      Object.entries(ev.respuestas).forEach(([criterioId, valor]) => {
        if (valor.respuesta !== "no") return;
        const { area, criterio } = CRITERIOS_INDEX[criterioId];
        filas.push({
          semana: formatearSemana(ev.semana),
          area: area.nombre,
          criterio: criterio.texto,
          observacion: valor.observacion?.trim() || "",
        });
      });
    });

  return filas;
}

// Observaciones generales (de todo el formulario) capturadas semana a semana.
export function recopilarObservacionesGenerales(evaluaciones) {
  return evaluaciones
    .filter((ev) => ev.observacionesGenerales?.trim())
    .slice()
    .sort((a, b) => a.semana.localeCompare(b.semana))
    .map((ev) => ({ semana: formatearSemana(ev.semana), texto: ev.observacionesGenerales.trim() }));
}

export function generarParrafoIntroductorio(resumen) {
  const pct = formatearPorcentaje(resumen.porcentaje);
  const notaSemanas =
    resumen.numeroSemanas < 4
      ? ` (con ${resumen.numeroSemanas} de las 4 semanas del mes capturadas hasta el momento)`
      : "";

  if (resumen.puntosAplicables === 0) {
    return "Aún no hay criterios evaluados en este mes para generar retroalimentación.";
  }
  if (resumen.porcentaje >= UMBRAL_FORTALEZA) {
    return `Durante el mes se registró un desempeño excelente${notaSemanas}, con un cumplimiento general de ${pct}. Se recomienda reconocer el esfuerzo del equipo y mantener los estándares alcanzados.`;
  }
  if (resumen.porcentaje >= UMBRAL_OPORTUNIDAD) {
    return `El desempeño del mes fue aceptable${notaSemanas}, con un cumplimiento general de ${pct}. Hay áreas puntuales que requieren atención para subir el nivel general.`;
  }
  return `El desempeño del mes estuvo por debajo del objetivo${notaSemanas}, con un cumplimiento general de ${pct}. Se recomienda establecer un plan de acción concreto con el encargado para las próximas semanas.`;
}
