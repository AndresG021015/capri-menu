import { useMemo, useState } from "react";
import { AREAS, crearRespuestasVacias } from "../data/criterios";
import {
  calcularResultado,
  formatearMoneda,
  formatearPorcentaje,
  nivelCumplimiento,
} from "../utils/calculos";
import { generarId, guardarEvaluacion, obtenerEncargados, obtenerSucursales } from "../utils/storage";
import { mesActual, semanaActual } from "../utils/fechas";
import AreaCard from "./AreaCard";
import Tarjeta from "./Tarjeta";


function evaluacionVacia() {
  return {
    id: null,
    sucursal: "",
    encargado: "",
    semana: semanaActual(),
    mes: mesActual(),
    evaluador: "",
    observacionesGenerales: "",
    respuestas: crearRespuestasVacias(),
    estado: "borrador",
  };
}

export default function FormularioSemanal({ evaluacionInicial, evaluaciones }) {
  const [datos, setDatos] = useState(() => evaluacionInicial ?? evaluacionVacia());
  const [errores, setErrores] = useState([]);
  const [mensaje, setMensaje] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const sucursalesSugeridas = useMemo(() => obtenerSucursales(evaluaciones), [evaluaciones]);
  const encargadosSugeridos = useMemo(() => obtenerEncargados(evaluaciones), [evaluaciones]);

  const resultado = useMemo(() => calcularResultado(datos.respuestas), [datos.respuestas]);
  const nivel = nivelCumplimiento(resultado.porcentaje);

  function actualizarCampo(campo, valor) {
    setDatos((d) => ({ ...d, [campo]: valor }));
  }

  function actualizarRespuesta(criterioId, valor) {
    setDatos((d) => ({ ...d, respuestas: { ...d.respuestas, [criterioId]: valor } }));
  }

  function validarCamposGenerales() {
    const faltantes = [];
    if (!datos.sucursal.trim()) faltantes.push("Sucursal");
    if (!datos.encargado.trim()) faltantes.push("Encargado");
    if (!datos.semana) faltantes.push("Semana evaluada");
    if (!datos.mes) faltantes.push("Mes");
    return faltantes;
  }

  async function guardar(forzarBorrador) {
    const faltantes = validarCamposGenerales();
    if (faltantes.length > 0) {
      setMensaje(null);
      setErrores([`Completa los siguientes campos antes de guardar: ${faltantes.join(", ")}.`]);
      return;
    }

    let estado = "completa";

    if (forzarBorrador) {
      estado = "borrador";
    } else if (resultado.sinResponder > 0) {
      const continuar = window.confirm(
        `Hay ${resultado.sinResponder} criterio(s) sin responder de ${resultado.totalCriterios}. ¿Deseas guardar esta evaluación como borrador?`
      );
      if (!continuar) return;
      estado = "borrador";
    }

    const id = datos.id ?? generarId();
    const evaluacionFinal = { ...datos, id, estado };

    setGuardando(true);
    setErrores([]);
    setMensaje(null);
    try {
      await guardarEvaluacion(evaluacionFinal);
      setDatos(evaluacionFinal);
      setMensaje(estado === "completa" ? "Evaluación guardada correctamente." : "Evaluación guardada como borrador.");
    } catch (err) {
      setErrores([`No se pudo guardar en la nube: ${err.message}`]);
    } finally {
      setGuardando(false);
    }
  }

  function nuevaEvaluacion() {
    setDatos(evaluacionVacia());
    setErrores([]);
    setMensaje(null);
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-24">
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <h2 className="mb-4 font-semibold text-gray-900">Datos generales</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Campo label="Sucursal" required>
            <input
              type="text"
              list="sucursales-sugeridas"
              value={datos.sucursal}
              onChange={(e) => actualizarCampo("sucursal", e.target.value)}
              className="campo"
              placeholder="Ej. Capri Centro"
            />
            <datalist id="sucursales-sugeridas">
              {sucursalesSugeridas.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </Campo>

          <Campo label="Encargado" required>
            <input
              type="text"
              list="encargados-sugeridos"
              value={datos.encargado}
              onChange={(e) => actualizarCampo("encargado", e.target.value)}
              className="campo"
              placeholder="Nombre del encargado"
            />
            <datalist id="encargados-sugeridos">
              {encargadosSugeridos.map((e) => (
                <option key={e} value={e} />
              ))}
            </datalist>
          </Campo>

          <Campo label="Semana evaluada" required>
            <input
              type="week"
              value={datos.semana}
              onChange={(e) => actualizarCampo("semana", e.target.value)}
              className="campo"
            />
          </Campo>

          <Campo label="Mes" required>
            <input
              type="month"
              value={datos.mes}
              onChange={(e) => actualizarCampo("mes", e.target.value)}
              className="campo"
            />
          </Campo>

          <Campo label="Evaluador">
            <input
              type="text"
              value={datos.evaluador}
              onChange={(e) => actualizarCampo("evaluador", e.target.value)}
              className="campo"
              placeholder="Nombre de quien evalúa"
            />
          </Campo>
        </div>

        <div className="mt-4">
          <Campo label="Observaciones generales">
            <textarea
              value={datos.observacionesGenerales}
              onChange={(e) => actualizarCampo("observacionesGenerales", e.target.value)}
              className="campo min-h-20"
              placeholder="Comentarios generales de la semana"
            />
          </Campo>
        </div>
      </div>

      {errores.length > 0 && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {errores.map((err) => (
            <p key={err}>{err}</p>
          ))}
        </div>
      )}

      {mensaje && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">{mensaje}</div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Tarjeta titulo="Puntos obtenidos" valor={`${resultado.puntosObtenidos}/${resultado.puntosAplicables}`} />
        <Tarjeta titulo="Cumplimiento" valor={formatearPorcentaje(resultado.porcentaje)} color={nivel} />
        <Tarjeta titulo="Bono estimado" valor={formatearMoneda(resultado.bono)} color={nivel} />
        <Tarjeta
          titulo="Criterios respondidos"
          valor={`${resultado.respondidos}/${resultado.totalCriterios}`}
          subtitulo={resultado.sinResponder > 0 ? `${resultado.sinResponder} pendientes` : "Completo"}
        />
      </div>

      <div className="space-y-4">
        {AREAS.map((area) => (
          <AreaCard key={area.id} area={area} respuestas={datos.respuestas} onChange={actualizarRespuesta} />
        ))}
      </div>

      <div className="fixed inset-x-0 bottom-0 border-t border-gray-200 bg-white/95 p-3 backdrop-blur">
        <div className="mx-auto flex max-w-4xl flex-wrap justify-end gap-2">
          <button type="button" onClick={nuevaEvaluacion} disabled={guardando} className="btn-secundario">
            Nueva evaluación semanal
          </button>
          <button type="button" onClick={() => guardar(true)} disabled={guardando} className="btn-secundario">
            Guardar como borrador
          </button>
          <button type="button" onClick={() => guardar(false)} disabled={guardando} className="btn-primario">
            {guardando ? "Guardando…" : "Guardar evaluación"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Campo({ label, required, children }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-gray-700">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </span>
      {children}
    </label>
  );
}
