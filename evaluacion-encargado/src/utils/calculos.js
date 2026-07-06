import { AREAS, BONO_MAXIMO_MENSUAL } from "../data/criterios";

// respuestas: { [criterioId]: { respuesta: 'si' | 'no' | 'na' | null, observacion: string } }

export function calcularResultado(respuestas) {
  let puntosObtenidos = 0;
  let puntosAplicables = 0;
  let respondidos = 0;
  let totalCriterios = 0;

  AREAS.forEach((area) => {
    area.criterios.forEach((criterio) => {
      totalCriterios += 1;
      const entrada = respuestas[criterio.id];
      const respuesta = entrada?.respuesta ?? null;

      if (respuesta === "si") {
        puntosObtenidos += criterio.puntos;
        puntosAplicables += criterio.puntos;
        respondidos += 1;
      } else if (respuesta === "no") {
        puntosAplicables += criterio.puntos;
        respondidos += 1;
      } else if (respuesta === "na") {
        respondidos += 1;
      }
    });
  });

  const porcentaje = puntosAplicables > 0 ? puntosObtenidos / puntosAplicables : 0;
  const bono = porcentaje * BONO_MAXIMO_MENSUAL;
  const sinResponder = totalCriterios - respondidos;

  return {
    puntosObtenidos,
    puntosAplicables,
    porcentaje,
    bono,
    totalCriterios,
    respondidos,
    sinResponder,
  };
}

export function calcularResultadoPorArea(respuestas) {
  return AREAS.map((area) => {
    let puntosObtenidos = 0;
    let puntosAplicables = 0;

    area.criterios.forEach((criterio) => {
      const respuesta = respuestas[criterio.id]?.respuesta ?? null;
      if (respuesta === "si") {
        puntosObtenidos += criterio.puntos;
        puntosAplicables += criterio.puntos;
      } else if (respuesta === "no") {
        puntosAplicables += criterio.puntos;
      }
    });

    const porcentaje = puntosAplicables > 0 ? puntosObtenidos / puntosAplicables : 0;

    return {
      areaId: area.id,
      nombre: area.nombre,
      puntosMaximos: area.puntosMaximos,
      puntosObtenidos,
      puntosAplicables,
      porcentaje,
    };
  });
}

export function calcularResumenMensual(evaluaciones) {
  const resultados = evaluaciones.map((ev) => ({ ev, resultado: calcularResultado(ev.respuestas) }));
  const puntosObtenidos = resultados.reduce((acc, { resultado }) => acc + resultado.puntosObtenidos, 0);
  const puntosAplicables = resultados.reduce((acc, { resultado }) => acc + resultado.puntosAplicables, 0);
  const porcentaje = puntosAplicables > 0 ? puntosObtenidos / puntosAplicables : 0;
  const bono = porcentaje * BONO_MAXIMO_MENSUAL;

  const porAreaAcumulado = {};
  AREAS.forEach((area) => {
    porAreaAcumulado[area.id] = {
      areaId: area.id,
      nombre: area.nombre,
      puntosMaximos: area.puntosMaximos,
      puntosObtenidos: 0,
      puntosAplicables: 0,
    };
  });

  evaluaciones.forEach((ev) => {
    calcularResultadoPorArea(ev.respuestas).forEach((res) => {
      porAreaAcumulado[res.areaId].puntosObtenidos += res.puntosObtenidos;
      porAreaAcumulado[res.areaId].puntosAplicables += res.puntosAplicables;
    });
  });

  const porArea = Object.values(porAreaAcumulado).map((res) => ({
    ...res,
    porcentaje: res.puntosAplicables > 0 ? res.puntosObtenidos / res.puntosAplicables : 0,
  }));

  const semanas = resultados
    .slice()
    .sort((a, b) => a.ev.semana.localeCompare(b.ev.semana))
    .map(({ ev, resultado }) => ({
      id: ev.id,
      semana: ev.semana,
      estado: ev.estado,
      ...resultado,
    }));

  return {
    puntosObtenidos,
    puntosAplicables,
    porcentaje,
    bono,
    porArea,
    semanas,
    numeroSemanas: evaluaciones.length,
  };
}

export function nivelCumplimiento(porcentaje) {
  if (porcentaje >= 0.9) return "alto";
  if (porcentaje >= 0.7) return "medio";
  return "bajo";
}

export function formatearPorcentaje(porcentaje) {
  return `${(porcentaje * 100).toFixed(1)}%`;
}

export function formatearMoneda(valor) {
  return valor.toLocaleString("es-MX", { style: "currency", currency: "MXN" });
}
