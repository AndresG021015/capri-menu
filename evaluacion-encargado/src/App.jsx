import { useEffect, useState } from "react";
import FormularioSemanal from "./components/FormularioSemanal";
import DashboardMensual from "./components/DashboardMensual";
import { DATOS_EJEMPLO } from "./data/datosEjemplo";
import { guardarEvaluaciones, limpiarEvaluaciones, obtenerEvaluaciones } from "./utils/storage";

function precargarDatosEjemplo() {
  if (obtenerEvaluaciones().length > 0) return;
  const ahora = new Date().toISOString();
  guardarEvaluaciones(DATOS_EJEMPLO.map((ev) => ({ ...ev, creadaEn: ahora, actualizadaEn: ahora })));
}

function App() {
  const [vista, setVista] = useState("formulario");
  const [evaluacionEditar, setEvaluacionEditar] = useState(null);
  const [formularioKey, setFormularioKey] = useState(0);
  const [actualizarClave, setActualizarClave] = useState(0);

  useEffect(() => {
    precargarDatosEjemplo();
  }, []);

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

  function alGuardarEvaluacion() {
    setActualizarClave((k) => k + 1);
  }

  function limpiarDatosDePrueba() {
    const confirmado = window.confirm(
      "¿Seguro que deseas borrar todas las evaluaciones guardadas? Esta acción no se puede deshacer."
    );
    if (!confirmado) return;
    limpiarEvaluaciones();
    setActualizarClave((k) => k + 1);
    irANuevaEvaluacion();
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="border-b border-gray-200 bg-white">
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
            <button type="button" onClick={limpiarDatosDePrueba} className="btn-peligro">
              Limpiar datos de prueba
            </button>
          </div>
        </div>
      </header>

      <main className="px-4 py-6">
        {vista === "formulario" ? (
          <FormularioSemanal
            key={formularioKey}
            evaluacionInicial={evaluacionEditar}
            onGuardado={alGuardarEvaluacion}
          />
        ) : (
          <DashboardMensual onEditarSemana={editarSemana} actualizarClave={actualizarClave} />
        )}
      </main>
    </div>
  );
}

export default App;
