import { AREAS } from "./criterios";

function generarRespuestas(excepciones = {}) {
  const respuestas = {};
  AREAS.forEach((area) => {
    area.criterios.forEach((criterio) => {
      respuestas[criterio.id] = excepciones[criterio.id] ?? { respuesta: "si", observacion: "" };
    });
  });
  return respuestas;
}

// Datos precargados de ejemplo para probar la app: una sucursal con 3 semanas
// completas de un mes cerrado y una semana en curso guardada como borrador.
export const DATOS_EJEMPLO = [
  {
    id: "ejemplo-1",
    sucursal: "Capri Centro",
    encargado: "Juan Pérez",
    semana: "2026-W23",
    mes: "2026-06",
    evaluador: "Ana Gómez",
    observacionesGenerales: "Semana con muy buen desempeño general.",
    estado: "completa",
    respuestas: generarRespuestas({
      "inventarios-4": { respuesta: "no", observacion: "Merma ligeramente por encima del objetivo en cortes finos." },
    }),
  },
  {
    id: "ejemplo-2",
    sucursal: "Capri Centro",
    encargado: "Juan Pérez",
    semana: "2026-W24",
    mes: "2026-06",
    evaluador: "Ana Gómez",
    observacionesGenerales: "Semana irregular, falta reforzar producción y limpieza.",
    estado: "completa",
    respuestas: generarRespuestas({
      "ventas-1": { respuesta: "no", observacion: "No se alcanzó la meta de ventas de la semana." },
      "inventarios-3": { respuesta: "no", observacion: "" },
      "produccion-2": { respuesta: "no", observacion: "Producción terminó después del horario establecido." },
      "calidad-3": { respuesta: "no", observacion: "" },
      "limpieza-2": { respuesta: "no", observacion: "Vitrinas encontradas con desorden al cierre." },
      "liderazgo-4": { respuesta: "no", observacion: "" },
      "ventas-2": { respuesta: "na", observacion: "Sin conteo de clientes disponible esta semana." },
    }),
  },
  {
    id: "ejemplo-3",
    sucursal: "Capri Centro",
    encargado: "Juan Pérez",
    semana: "2026-W25",
    mes: "2026-06",
    evaluador: "Ana Gómez",
    observacionesGenerales: "Semana baja: se requiere plan de acción con el encargado.",
    estado: "completa",
    respuestas: generarRespuestas({
      "ventas-1": { respuesta: "no", observacion: "" },
      "ventas-3": { respuesta: "no", observacion: "" },
      "inventarios-1": { respuesta: "no", observacion: "" },
      "inventarios-2": { respuesta: "no", observacion: "" },
      "inventarios-4": { respuesta: "no", observacion: "Mermas fuera de objetivo por segunda semana consecutiva." },
      "produccion-1": { respuesta: "no", observacion: "" },
      "produccion-3": { respuesta: "no", observacion: "" },
      "calidad-2": { respuesta: "no", observacion: "Se encontró producto oxidado en vitrina." },
      "calidad-4": { respuesta: "no", observacion: "" },
      "limpieza-1": { respuesta: "no", observacion: "" },
      "limpieza-4": { respuesta: "no", observacion: "" },
      "liderazgo-1": { respuesta: "no", observacion: "Personal llegó tarde en 3 ocasiones." },
      "liderazgo-3": { respuesta: "no", observacion: "" },
      "administracion-2": { respuesta: "no", observacion: "" },
    }),
  },
  {
    id: "ejemplo-4",
    sucursal: "Capri Centro",
    encargado: "Juan Pérez",
    semana: "2026-W26",
    mes: "2026-06",
    evaluador: "Ana Gómez",
    observacionesGenerales: "Recuperación notable tras el plan de acción.",
    estado: "completa",
    respuestas: generarRespuestas({
      "produccion-4": { respuesta: "no", observacion: "" },
      "administracion-3": { respuesta: "no", observacion: "" },
    }),
  },
  {
    id: "ejemplo-5",
    sucursal: "Capri Centro",
    encargado: "Juan Pérez",
    semana: "2026-W27",
    mes: "2026-07",
    evaluador: "Ana Gómez",
    observacionesGenerales: "Evaluación de la semana en curso, aún sin terminar.",
    estado: "borrador",
    respuestas: (() => {
      const respuestas = generarRespuestas();
      // Semana en curso: solo se han capturado las áreas de ventas y calidad.
      AREAS.filter((a) => !["ventas", "calidad"].includes(a.id)).forEach((area) => {
        area.criterios.forEach((criterio) => {
          respuestas[criterio.id] = { respuesta: null, observacion: "" };
        });
      });
      return respuestas;
    })(),
  },
];
