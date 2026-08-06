import * as XLSX from "xlsx";
import { CRITERIOS_INDEX } from "../data/criterios";
import { calcularResumenMensual, formatearPorcentaje } from "./calculos";
import { formatearMes, formatearSemana } from "./fechas";

const ETIQUETA_RESPUESTA = { si: "Sí", no: "No", na: "N/A" };

export function exportarEvaluacionesExcel(evaluaciones, mes) {
  const libro = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(libro, construirHojaResumenMensual(evaluaciones, mes), "Resumen mensual");
  XLSX.utils.book_append_sheet(libro, construirHojaDetalleSemanal(evaluaciones), "Detalle semanal");
  XLSX.utils.book_append_sheet(libro, construirHojaResumenPorArea(evaluaciones), "Resumen por área");
  XLSX.utils.book_append_sheet(libro, construirHojaObservaciones(evaluaciones), "Observaciones");

  const nombreArchivo = `Evaluacion_Capri_${mes || "sin_mes"}.xlsx`;
  XLSX.writeFile(libro, nombreArchivo);
}

function construirHojaResumenMensual(evaluaciones, mes) {
  const grupos = new Map();

  evaluaciones.forEach((ev) => {
    const clave = `${ev.sucursal}||${ev.encargado}`;
    if (!grupos.has(clave)) grupos.set(clave, []);
    grupos.get(clave).push(ev);
  });

  const filas = Array.from(grupos.values()).map((evsGrupo) => {
    const resumen = calcularResumenMensual(evsGrupo);
    const evaluadores = Array.from(new Set(evsGrupo.map((ev) => ev.evaluador).filter(Boolean)));

    return {
      Sucursal: evsGrupo[0].sucursal,
      Encargado: evsGrupo[0].encargado,
      Mes: formatearMes(mes),
      Evaluador: evaluadores.join(", "),
      "Puntos obtenidos": resumen.puntosObtenidos,
      "Puntos aplicables": resumen.puntosAplicables,
      "% Cumplimiento": formatearPorcentaje(resumen.porcentaje),
      "Bono mensual estimado": Number(resumen.bono.toFixed(2)),
    };
  });

  return XLSX.utils.json_to_sheet(filas);
}

function construirHojaDetalleSemanal(evaluaciones) {
  const filas = [];

  evaluaciones
    .slice()
    .sort((a, b) => a.semana.localeCompare(b.semana))
    .forEach((ev) => {
      Object.entries(ev.respuestas).forEach(([criterioId, valor]) => {
        if (!valor.respuesta) return;
        const { area, criterio } = CRITERIOS_INDEX[criterioId];
        const puntosObtenidos = valor.respuesta === "si" ? criterio.puntos : 0;

        filas.push({
          Semana: formatearSemana(ev.semana),
          Área: area.nombre,
          Criterio: criterio.texto,
          Puntos: criterio.puntos,
          Respuesta: ETIQUETA_RESPUESTA[valor.respuesta] ?? "",
          "Puntos obtenidos": puntosObtenidos,
          Observaciones: valor.observacion || "",
        });
      });
    });

  return XLSX.utils.json_to_sheet(filas);
}

function construirHojaResumenPorArea(evaluaciones) {
  const resumen = calcularResumenMensual(evaluaciones);

  const filas = resumen.porArea.map((area) => ({
    Área: area.nombre,
    "Puntos obtenidos": area.puntosObtenidos,
    "Puntos aplicables": area.puntosAplicables,
    "%": area.puntosAplicables > 0 ? formatearPorcentaje(area.porcentaje) : "—",
  }));

  return XLSX.utils.json_to_sheet(filas);
}

function construirHojaObservaciones(evaluaciones) {
  const filas = [];

  evaluaciones
    .slice()
    .sort((a, b) => a.semana.localeCompare(b.semana))
    .forEach((ev) => {
      if (ev.observacionesGenerales?.trim()) {
        filas.push({
          Semana: formatearSemana(ev.semana),
          Área: "General",
          Criterio: "Observaciones generales",
          Observación: ev.observacionesGenerales.trim(),
        });
      }

      Object.entries(ev.respuestas).forEach(([criterioId, valor]) => {
        if (!valor.observacion?.trim()) return;
        const { area, criterio } = CRITERIOS_INDEX[criterioId];
        filas.push({
          Semana: formatearSemana(ev.semana),
          Área: area.nombre,
          Criterio: criterio.texto,
          Observación: valor.observacion.trim(),
        });
      });
    });

  return XLSX.utils.json_to_sheet(filas);
}
