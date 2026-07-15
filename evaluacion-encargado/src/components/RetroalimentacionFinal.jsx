import { useMemo, useState } from "react";
import { calcularResumenMensual, formatearMoneda, formatearPorcentaje, nivelCumplimiento } from "../utils/calculos";
import {
  clasificarAreas,
  generarParrafoIntroductorio,
  recopilarCriteriosIncumplidos,
  recopilarObservacionesGenerales,
} from "../utils/retroalimentacion";
import { obtenerEncargados, obtenerEvaluacionesDelMes, obtenerMesesDisponibles, obtenerSucursales } from "../utils/storage";
import { formatearMes, mesActual } from "../utils/fechas";
import Tarjeta from "./Tarjeta";

export default function RetroalimentacionFinal({ evaluaciones: todasLasEvaluaciones }) {
  const mesesDisponibles = useMemo(() => {
    const meses = obtenerMesesDisponibles(todasLasEvaluaciones);
    return meses.length > 0 ? meses : [mesActual()];
  }, [todasLasEvaluaciones]);

  const sucursales = useMemo(() => obtenerSucursales(todasLasEvaluaciones), [todasLasEvaluaciones]);
  const encargados = useMemo(() => obtenerEncargados(todasLasEvaluaciones), [todasLasEvaluaciones]);

  const [mes, setMes] = useState(mesesDisponibles[mesesDisponibles.length - 1]);
  const [sucursal, setSucursal] = useState("");
  const [encargado, setEncargado] = useState("");
  const [comentarioFinal, setComentarioFinal] = useState("");

  const mesSeleccionado = mesesDisponibles.includes(mes) ? mes : mesesDisponibles[mesesDisponibles.length - 1];
  const sucursalSeleccionada = sucursal || sucursales[0] || "";
  const encargadoSeleccionado = encargado || encargados[0] || "";

  const evaluaciones = useMemo(
    () =>
      obtenerEvaluacionesDelMes(todasLasEvaluaciones, mesSeleccionado, {
        sucursal: sucursalSeleccionada,
        encargado: encargadoSeleccionado,
      }),
    [todasLasEvaluaciones, mesSeleccionado, sucursalSeleccionada, encargadoSeleccionado]
  );

  const resumen = useMemo(() => calcularResumenMensual(evaluaciones), [evaluaciones]);
  const nivel = nivelCumplimiento(resumen.porcentaje);
  const { fortalezas, oportunidades } = useMemo(() => clasificarAreas(resumen.porArea), [resumen]);
  const criteriosIncumplidos = useMemo(() => recopilarCriteriosIncumplidos(evaluaciones), [evaluaciones]);
  const observacionesGenerales = useMemo(() => recopilarObservacionesGenerales(evaluaciones), [evaluaciones]);
  const parrafo = useMemo(() => generarParrafoIntroductorio(resumen), [resumen]);
  const semanasBorrador = evaluaciones.filter((ev) => ev.estado !== "completa").length;

  const hayDatos = sucursalSeleccionada && encargadoSeleccionado;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm print:hidden">
        <h2 className="mb-4 font-semibold text-gray-900">Generar retroalimentación</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-gray-700">Mes</span>
            <select value={mesSeleccionado} onChange={(e) => setMes(e.target.value)} className="campo">
              {mesesDisponibles.map((m) => (
                <option key={m} value={m}>
                  {formatearMes(m)}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm">
            <span className="mb-1 block font-medium text-gray-700">Sucursal</span>
            <select
              value={sucursalSeleccionada}
              onChange={(e) => setSucursal(e.target.value)}
              className="campo"
              disabled={sucursales.length === 0}
            >
              {sucursales.length === 0 && <option value="">Sin datos</option>}
              {sucursales.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm">
            <span className="mb-1 block font-medium text-gray-700">Encargado</span>
            <select
              value={encargadoSeleccionado}
              onChange={(e) => setEncargado(e.target.value)}
              className="campo"
              disabled={encargados.length === 0}
            >
              {encargados.length === 0 && <option value="">Sin datos</option>}
              {encargados.map((e) => (
                <option key={e} value={e}>
                  {e}
                </option>
              ))}
            </select>
          </label>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          disabled={!hayDatos}
          className="btn-primario mt-4 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Imprimir / Guardar PDF
        </button>
      </div>

      {!hayDatos ? (
        <p className="py-10 text-center text-sm text-gray-500">
          Captura al menos una evaluación semanal para poder generar la retroalimentación.
        </p>
      ) : (
        <div className="space-y-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm print:border-0 print:shadow-none">
          <header className="border-b border-gray-200 pb-4">
            <h1 className="text-xl font-bold text-gray-900">Retroalimentación final del mes</h1>
            <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-gray-600 sm:grid-cols-4">
              <div>
                <dt className="font-medium text-gray-800">Sucursal</dt>
                <dd>{sucursalSeleccionada}</dd>
              </div>
              <div>
                <dt className="font-medium text-gray-800">Encargado</dt>
                <dd>{encargadoSeleccionado}</dd>
              </div>
              <div>
                <dt className="font-medium text-gray-800">Mes</dt>
                <dd>{formatearMes(mesSeleccionado)}</dd>
              </div>
              <div>
                <dt className="font-medium text-gray-800">Semanas capturadas</dt>
                <dd>{resumen.numeroSemanas} de 4</dd>
              </div>
            </dl>
          </header>

          {semanasBorrador > 0 && (
            <p className="rounded-lg border border-yellow-200 bg-yellow-50 p-3 text-sm text-yellow-800 print:hidden">
              {semanasBorrador} de las semanas incluidas todavía está{semanasBorrador === 1 ? "" : "n"} guardada
              {semanasBorrador === 1 ? "" : "s"} como borrador. Complétala{semanasBorrador === 1 ? "" : "s"} antes de
              entregar esta retroalimentación si quieres que el total sea definitivo.
            </p>
          )}

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Tarjeta titulo="Puntos obtenidos" valor={`${resumen.puntosObtenidos}/${resumen.puntosAplicables}`} />
            <Tarjeta titulo="Cumplimiento mensual" valor={formatearPorcentaje(resumen.porcentaje)} color={nivel} />
            <Tarjeta titulo="Bono estimado" valor={formatearMoneda(resumen.bono)} color={nivel} subtitulo="Sobre $4,000 MXN" />
            <Tarjeta titulo="Semanas capturadas" valor={resumen.numeroSemanas} />
          </div>

          <p className="text-sm leading-relaxed text-gray-800">{parrafo}</p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <h3 className="mb-2 font-semibold text-green-700">Fortalezas</h3>
              {fortalezas.length === 0 ? (
                <p className="text-sm text-gray-500">Ningún área alcanzó el 90% de cumplimiento este mes.</p>
              ) : (
                <ul className="space-y-1 text-sm text-gray-700">
                  {fortalezas.map((area) => (
                    <li key={area.areaId}>
                      • {area.nombre} — {formatearPorcentaje(area.porcentaje)}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <h3 className="mb-2 font-semibold text-red-700">Áreas de oportunidad</h3>
              {oportunidades.length === 0 ? (
                <p className="text-sm text-gray-500">Ningún área quedó por debajo del 70% de cumplimiento.</p>
              ) : (
                <ul className="space-y-1 text-sm text-gray-700">
                  {oportunidades.map((area) => (
                    <li key={area.areaId}>
                      • {area.nombre} — {formatearPorcentaje(area.porcentaje)}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div>
            <h3 className="mb-2 font-semibold text-gray-900">Criterios marcados "No" durante el mes</h3>
            {criteriosIncumplidos.length === 0 ? (
              <p className="text-sm text-gray-500">No hubo criterios marcados como "No" en este mes.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[500px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 text-gray-500">
                      <th className="py-2 pr-2 font-medium">Semana</th>
                      <th className="py-2 pr-2 font-medium">Área</th>
                      <th className="py-2 pr-2 font-medium">Criterio</th>
                      <th className="py-2 pr-2 font-medium">Observación</th>
                    </tr>
                  </thead>
                  <tbody>
                    {criteriosIncumplidos.map((fila, i) => (
                      <tr key={i} className="border-b border-gray-100 last:border-b-0 align-top">
                        <td className="py-2 pr-2 whitespace-nowrap">{fila.semana}</td>
                        <td className="py-2 pr-2">{fila.area}</td>
                        <td className="py-2 pr-2">{fila.criterio}</td>
                        <td className="py-2 pr-2 text-gray-600">{fila.observacion || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {observacionesGenerales.length > 0 && (
            <div>
              <h3 className="mb-2 font-semibold text-gray-900">Observaciones generales por semana</h3>
              <ul className="space-y-2 text-sm text-gray-700">
                {observacionesGenerales.map((obs) => (
                  <li key={obs.semana}>
                    <span className="font-medium text-gray-800">{obs.semana}:</span> {obs.texto}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <h3 className="mb-2 font-semibold text-gray-900">Comentario final del evaluador</h3>
            <textarea
              value={comentarioFinal}
              onChange={(e) => setComentarioFinal(e.target.value)}
              className="campo min-h-24 print:hidden"
              placeholder="Escribe aquí el comentario final antes de imprimir (no se guarda automáticamente)."
            />
            <p className="hidden whitespace-pre-wrap text-sm text-gray-800 print:block">{comentarioFinal}</p>
          </div>
        </div>
      )}
    </div>
  );
}
