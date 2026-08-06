# Evaluación Encargado Capri

Aplicación web para evaluar semanal y mensualmente a un Encargado de Carnicería/Gerente,
calcular el porcentaje de cumplimiento y estimar el bono mensual (máximo $4,000 MXN).

Las evaluaciones se guardan en **Firebase Firestore**, así que se sincronizan en
tiempo real entre cualquier dispositivo o navegador que abra la app (celular,
computadora, varias sucursales, etc.) — no dependen de `localStorage`.

## Requisitos

- Node.js 18 o superior
- npm

## Instalación y ejecución

```bash
npm install
npm run dev
```

Abre la URL que muestra la terminal (por defecto `http://localhost:5173`).

## Base de datos (Firebase Firestore)

La configuración del proyecto de Firebase está en `src/firebase.js`. Ya apunta al
proyecto de Firestore en uso, así que no necesitas configurar nada para correr la
app localmente o desplegarla — solo asegúrate de que la base de datos exista y
tenga estas reglas publicadas (Firebase Console → Firestore Database → Reglas):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /evaluaciones/{evalId} {
      allow read, write: if true;
    }
  }
}
```

Estas reglas dejan la colección `evaluaciones` abierta a cualquiera con el link de
la app (no hay sistema de usuarios/login). Es un trade-off razonable para una
herramienta interna de una sola empresa; si más adelante se necesita restringir el
acceso, se puede agregar Firebase Authentication y condicionar las reglas a un
usuario autenticado.

Si quieres usar tu propio proyecto de Firebase en vez del actual, reemplaza el
objeto `firebaseConfig` en `src/firebase.js` con el de tu proyecto (Firebase
Console → ⚙️ Configuración del proyecto → Tus apps).

Otros comandos disponibles:

```bash
npm run build    # genera la versión de producción en dist/
npm run preview  # sirve la versión de producción localmente
npm run lint      # revisa el código con oxlint
```

## Datos de ejemplo

La primera vez que se abre la app (con la colección de Firestore vacía), se
precargan automáticamente evaluaciones de ejemplo de la sucursal "Capri Centro" con:

- 4 semanas completas de junio de 2026, con desempeño alto, medio y bajo para
  poder ver los tres colores de cumplimiento en el dashboard.
- 1 evaluación en curso (borrador) de julio de 2026, con solo algunas áreas contestadas.

Puedes borrar estos datos en cualquier momento con el botón **"Limpiar datos de prueba"**
(pide confirmación antes de borrar).

## Estructura del proyecto

```
src/
  firebase.js           Inicialización de Firebase/Firestore
  hooks/
    useEvaluaciones.js  Suscripción en tiempo real a la colección de Firestore
  data/
    criterios.js         Áreas y criterios de evaluación (100 puntos en total)
    datosEjemplo.js       Evaluaciones de ejemplo precargadas
  utils/
    calculos.js           Fórmulas de puntos, porcentaje y bono
    storage.js             Lectura/escritura de evaluaciones en Firestore
    fechas.js               Formateo de semana ISO y mes
    exportarExcel.js      Generación del archivo .xlsx con 4 hojas
  components/
    FormularioSemanal.jsx  Formulario de evaluación semanal
    DashboardMensual.jsx   Resumen mensual, tabla de semanas y desglose por área
    AreaCard.jsx           Tarjeta colapsable de un área con sus criterios
    CriterioRow.jsx        Fila de un criterio (Sí/No/N-A + observación)
    SelectorRespuesta.jsx  Botones de respuesta Sí/No/N-A
    Tarjeta.jsx            Tarjeta de estadística del dashboard
  App.jsx                 Navegación entre formulario y dashboard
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
- El botón "Guardar evaluación" se deshabilita mientras se escribe en Firestore; si
  falla la conexión, se muestra el error en pantalla sin perder lo capturado.

## Retroalimentación final

El botón **"Retroalimentación final"** genera un reporte imprimible (botón
"Imprimir / Guardar PDF", usa el diálogo nativo del navegador) con, para el
mes/sucursal/encargado seleccionados:

- Puntaje, % de cumplimiento y bono acumulados de todas las semanas capturadas.
- Un párrafo introductorio generado según el nivel de cumplimiento del mes.
- Fortalezas (áreas con 90%+ de cumplimiento) y áreas de oportunidad (áreas con
  menos de 70%).
- Una tabla con todos los criterios marcados **"No"** durante el mes, con su
  semana y observación.
- Las observaciones generales capturadas semana a semana.
- Un campo de comentario final para el evaluador (no se guarda, es solo para
  incluir en el PDF/impresión).

Si alguna de las semanas incluidas sigue guardada como borrador, se muestra una
advertencia para completarla antes de considerar el total como definitivo.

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
