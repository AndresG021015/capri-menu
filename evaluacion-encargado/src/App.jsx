import { useEffect, useRef, useState } from "react";
import FormularioSemanal from "./components/FormularioSemanal";
import DashboardMensual from "./components/DashboardMensual";
import RetroalimentacionFinal from "./components/RetroalimentacionFinal";
import { DATOS_EJEMPLO } from "./data/datosEjemplo";
import { guardarEvaluacion, limpiarEvaluaciones } from "./utils/storage";
import { useEvaluaciones } from "./hooks/useEvaluaciones";

function App() {
  const { evaluaciones, cargando, error } = useEvaluaciones();
  const [vista, setVista] = useState("formulario");
  const [evaluacionEditar, setEvaluacionEditar] = useState(null);
  const [formularioKey, setFormularioKey] = useState(0);
  const precargaIntentada = useRef(false);

  useEffect(() => {
    if (cargando || precargaIntentada.current || evaluaciones.length > 0) return;
    precargaIntentada.current = true;
    DATOS_EJEMPLO.forEach((ev) => guardarEvaluacion(ev));
  }, [cargando, evaluaciones.length]);

  function irANuevaEvaluacion() {
    setEvaluacionEditar(null);
    setFormularioKey((k) => k + 1);
    setVista("formulario");
  }

  function editarSemana(evaluacion) {
    setEvaluacionEditar(evaluacion);
    setFormularioKey((k) => k + 1);
    setVista("formulario");
  }

  async function limpiarDatosDePrueba() {
    const confirmado = window.confirm(
      "¿Seguro que deseas borrar todas las evaluaciones guardadas? Esta acción no se puede deshacer."
    );
    if (!confirmado) return;
    await limpiarEvaluaciones();
    irANuevaEvaluacion();
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="border-b border-gray-200 bg-white print:hidden">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-lg font-bold text-gray-900">Evaluación Encargado Capri</h1>
            <p className="text-xs text-gray-500">Evaluación semanal y resumen mensual de desempeño</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={irANuevaEvaluacion}
              className={vista === "formulario" ? "btn-primario" : "btn-secundario"}
            >
              Nueva evaluación semanal
            </button>
            <button
              type="button"
              onClick={() => setVista("dashboard")}
              className={vista === "dashboard" ? "btn-primario" : "btn-secundario"}
            >
              Ver resumen mensual
            </button>
            <button
              type="button"
              onClick={() => setVista("retroalimentacion")}
              className={vista === "retroalimentacion" ? "btn-primario" : "btn-secundario"}
            >
              Retroalimentación final
            </button>
            <button type="button" onClick={limpiarDatosDePrueba} className="btn-peligro">
              Limpiar datos de prueba
            </button>
          </div>
        </div>
      </header>

      <main className="px-4 py-6">
        {error && (
          <div className="mx-auto mb-4 max-w-5xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            No se pudo conectar con la base de datos: {error}
          </div>
        )}

        {cargando ? (
          <p className="py-10 text-center text-sm text-gray-500">Cargando evaluaciones…</p>
        ) : vista === "formulario" ? (
          <FormularioSemanal
            key={formularioKey}
            evaluacionInicial={evaluacionEditar}
            evaluaciones={evaluaciones}
          />
        ) : vista === "dashboard" ? (
          <DashboardMensual evaluaciones={evaluaciones} onEditarSemana={editarSemana} />
        ) : (
          <RetroalimentacionFinal evaluaciones={evaluaciones} />
        )}
      </main>
    </div>
  );
}

export default App;
