// Estructura de la evaluación mensual/semanal del Encargado de Carnicería/Gerente.
// Cada área agrupa criterios con puntos fijos. La suma total de puntos es 100.

export const AREAS = [
  {
    id: "ventas",
    nombre: "Ventas e Indicadores Comerciales",
    puntosMaximos: 20,
    criterios: [
      { id: "ventas-1", texto: "Cumplimiento de la meta de ventas mensual", puntos: 7 },
      { id: "ventas-2", texto: "Cumplimiento de la meta de número de clientes mensual", puntos: 6 },
      { id: "ventas-3", texto: "Cumplimiento del ticket promedio mensual", puntos: 7 },
    ],
  },
  {
    id: "inventarios",
    nombre: "Inventarios y Rendimientos",
    puntosMaximos: 20,
    criterios: [
      { id: "inventarios-1", texto: "Inventarios realizados en tiempo", puntos: 4 },
      { id: "inventarios-2", texto: "Diferencia de inventario dentro del objetivo", puntos: 4 },
      { id: "inventarios-3", texto: "Rendimientos dentro del estándar", puntos: 4 },
      { id: "inventarios-4", texto: "Mermas dentro del objetivo", puntos: 4 },
      { id: "inventarios-5", texto: "Pedido semanal acorde a ventas e inventario", puntos: 4 },
    ],
  },
  {
    id: "produccion",
    nombre: "Producción",
    puntosMaximos: 20,
    criterios: [
      { id: "produccion-1", texto: "Programa diario de producción cumplido", puntos: 4 },
      { id: "produccion-2", texto: "Producción terminada antes del horario establecido", puntos: 4 },
      { id: "produccion-3", texto: "Pedidos especiales completos y a tiempo", puntos: 4 },
      { id: "produccion-4", texto: "Producto correctamente rotado PEPS", puntos: 4 },
      { id: "produccion-5", texto: "Área de producción organizada durante la jornada", puntos: 4 },
    ],
  },
  {
    id: "calidad",
    nombre: "Calidad del Producto",
    puntosMaximos: 15,
    criterios: [
      { id: "calidad-1", texto: "Carne con buena presentación", puntos: 3 },
      { id: "calidad-2", texto: "Sin producto oxidado o en mal estado", puntos: 3 },
      { id: "calidad-3", texto: "Cortes conforme al estándar de Capri", puntos: 3 },
      { id: "calidad-4", texto: "Empacado y exhibición correctos", puntos: 3 },
      { id: "calidad-5", texto: "Producto limpio y apto para venta", puntos: 3 },
    ],
  },
  {
    id: "limpieza",
    nombre: "Limpieza e Inocuidad",
    puntosMaximos: 10,
    criterios: [
      { id: "limpieza-1", texto: "Cámara y refrigeradores limpios", puntos: 2 },
      { id: "limpieza-2", texto: "Vitrinas limpias y ordenadas", puntos: 2 },
      { id: "limpieza-3", texto: "Herramientas limpias y sanitizadas", puntos: 2 },
      { id: "limpieza-4", texto: "Área de trabajo limpia al cierre", puntos: 2 },
      { id: "limpieza-5", texto: "Uso correcto de uniforme y equipo de protección", puntos: 2 },
    ],
  },
  {
    id: "liderazgo",
    nombre: "Liderazgo del Equipo",
    puntosMaximos: 10,
    criterios: [
      { id: "liderazgo-1", texto: "Personal puntual y completo", puntos: 2 },
      { id: "liderazgo-2", texto: "Tareas correctamente asignadas", puntos: 2 },
      { id: "liderazgo-3", texto: "Supervisión constante del área", puntos: 2 },
      { id: "liderazgo-4", texto: "Cumplimiento de instrucciones de gerencia", puntos: 2 },
      { id: "liderazgo-5", texto: "Buen ambiente y disciplina del equipo", puntos: 2 },
    ],
  },
  {
    id: "administracion",
    nombre: "Administración",
    puntosMaximos: 5,
    criterios: [
      { id: "administracion-1", texto: "Inventarios capturados correctamente", puntos: 2 },
      { id: "administracion-2", texto: "Comunicación oportuna de incidencias", puntos: 2 },
      { id: "administracion-3", texto: "Formatos y registros completos", puntos: 1 },
    ],
  },
];

export const PUNTOS_TOTALES = AREAS.reduce((acc, area) => acc + area.puntosMaximos, 0);

export const BONO_MAXIMO_MENSUAL = 4000;

// Mapa rápido criterioId -> { area, criterio } para lookups en cálculos y exportación.
export const CRITERIOS_INDEX = AREAS.reduce((index, area) => {
  area.criterios.forEach((criterio) => {
    index[criterio.id] = { area, criterio };
  });
  return index;
}, {});

export function crearRespuestasVacias() {
  const respuestas = {};
  AREAS.forEach((area) => {
    area.criterios.forEach((criterio) => {
      respuestas[criterio.id] = { respuesta: null, observacion: "" };
    });
  });
  return respuestas;
}
