# Evaluación Encargado Capri

Aplicación web para evaluar semanal y mensualmente a un Encargado de Carnicería/Gerente,
calcular el porcentaje de cumplimiento y estimar el bono mensual (máximo $4,000 MXN).

No requiere backend: toda la información se guarda en el `localStorage` del navegador.

## Requisitos

- Node.js 18 o superior
- npm

## Instalación y ejecución

```bash
npm install
npm run dev
```

Abre la URL que muestra la terminal (por defecto `http://localhost:5173`).

Otros comandos disponibles:

```bash
npm run build    # genera la versión de producción en dist/
npm run preview  # sirve la versión de producción localmente
npm run lint      # revisa el código con oxlint
```

## Datos de ejemplo

La primera vez que se abre la app (con el `localStorage` vacío), se precargan
automáticamente evaluaciones de ejemplo de la sucursal "Capri Centro" con:

- 4 semanas completas de junio de 2026, con desempeño alto, medio y bajo para
  poder ver los tres colores de cumplimiento en el dashboard.
- 1 evaluación en curso (borrador) de julio de 2026, con solo algunas áreas contestadas.

Puedes borrar estos datos en cualquier momento con el botón **"Limpiar datos de prueba"**
(pide confirmación antes de borrar).

## Estructura del proyecto

```
src/
  data/
    criterios.js       Áreas y criterios de evaluación (100 puntos en total)
    datosEjemplo.js     Evaluaciones de ejemplo precargadas
  utils/
    calculos.js         Fórmulas de puntos, porcentaje y bono
    storage.js           Lectura/escritura de evaluaciones en localStorage
    fechas.js             Formateo de semana ISO y mes
    exportarExcel.js    Generación del archivo .xlsx con 4 hojas
  components/
    FormularioSemanal.jsx  Formulario de evaluación semanal
    DashboardMensual.jsx   Resumen mensual, tabla de semanas y desglose por área
    AreaCard.jsx           Tarjeta colapsable de un área con sus criterios
    CriterioRow.jsx        Fila de un criterio (Sí/No/N-A + observación)
    SelectorRespuesta.jsx  Botones de respuesta Sí/No/N-A
    Tarjeta.jsx            Tarjeta de estadística del dashboard
  App.jsx               Navegación entre formulario y dashboard
```

## Reglas de cálculo

- Cada criterio suma sus puntos si la respuesta es **Sí**.
- Si la respuesta es **No**, suma 0 puntos pero sigue contando como aplicable.
- Si la respuesta es **N/A**, el criterio se elimina del total aplicable de esa semana.
- `% cumplimiento = puntos_obtenidos / puntos_aplicables` (0% si no hay puntos aplicables).
- `bono estimado = % cumplimiento × $4,000 MXN`.
- El resumen mensual suma los puntos obtenidos y aplicables de todas las semanas
  capturadas en el mes antes de calcular el porcentaje y el bono mensual.

## Guardado y validaciones

- No se puede guardar una evaluación si falta Sucursal, Encargado, Semana o Mes.
- Si hay criterios sin responder, se advierte antes de guardar y se puede continuar
  como **borrador**.
- El botón "Guardar como borrador" siempre guarda sin exigir que todos los criterios
  estén respondidos.
- "Limpiar datos de prueba" pide confirmación antes de borrar todas las evaluaciones.

## Exportar a Excel

Desde el dashboard mensual, el botón **"Exportar Excel"** genera un archivo `.xlsx`
(usando la librería [xlsx](https://www.npmjs.com/package/xlsx)) con las evaluaciones
del mes y filtros seleccionados, en 4 hojas:

1. **Resumen mensual**: sucursal, encargado, mes, evaluador, puntos obtenidos,
   puntos aplicables, % de cumplimiento y bono mensual estimado.
2. **Detalle semanal**: semana, área, criterio, puntos, respuesta, puntos obtenidos
   y observaciones, fila por cada criterio respondido.
3. **Resumen por área**: puntos obtenidos, aplicables y % de cada una de las 7 áreas.
4. **Observaciones**: todas las observaciones generales y por criterio capturadas.
