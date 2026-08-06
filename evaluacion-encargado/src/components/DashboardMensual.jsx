import { useMemo, useState } from "react";
import {
  formatearMoneda,
  formatearPorcentaje,
  calcularResumenMensual,
  nivelCumplimiento,
} from "../utils/calculos";
import { obtenerEncargados, obtenerEvaluacionesDelMes, obtenerMesesDisponibles, obtenerSucursales } from "../utils/storage";
import { formatearMes, formatearSemana, mesActual } from "../utils/fechas";
import { exportarEvaluacionesExcel } from "../utils/exportarExcel";
import Tarjeta from "./Tarjeta";

export default function DashboardMensual({ evaluaciones: todasLasEvaluaciones, onEditarSemana }) {
  const mesesDisponibles = useMemo(() => {
    const meses = obtenerMesesDisponibles(todasLasEvaluaciones);
    return meses.length > 0 ? meses : [mesActual()];
  }, [todasLasEvaluaciones]);

  const sucursales = useMemo(() => obtenerSucursales(todasLasEvaluaciones), [todasLasEvaluaciones]);
  const encargados = useMemo(() => obtenerEncargados(todasLasEvaluaciones), [todasLasEvaluaciones]);

  const [mes, setMes] = useState(mesesDisponibles[mesesDisponibles.length - 1]);
  const [sucursal, setSucursal] = useState("");
  const [encargado, setEncargado] = useState("");

  const mesSeleccionado = mesesDisponibles.includes(mes) ? mes : mesesDisponibles[mesesDisponibles.length - 1];

  const evaluaciones = useMemo(
    () => obtenerEvaluacionesDelMes(todasLasEvaluaciones, mesSeleccionado, { sucursal, encargado }),
    [todasLasEvaluaciones, mesSeleccionado, sucursal, encargado]
  );

  const resumen = useMemo(() => calcularResumenMensual(evaluaciones), [evaluaciones]);
  const nivel = nivelCumplimiento(resumen.porcentaje);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <h2 className="mb-4 font-semibold text-gray-900">Filtros</h2>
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
            <select value={sucursal} onChange={(e) => setSucursal(e.target.value)} className="campo">
              <option value="">Todas</option>
              {sucursales.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm">
            <span className="mb-1 block font-medium text-gray-700">Encargado</span>
            <select value={encargado} onChange={(e) => setEncargado(e.target.value)} className="campo">
              <option value="">Todos</option>
              {encargados.map((e) => (
                <option key={e} value={e}>
                  {e}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Tarjeta titulo="Puntos obtenidos" valor={`${resumen.puntosObtenidos}/${resumen.puntosAplicables}`} />
        <Tarjeta titulo="Cumplimiento mensual" valor={formatearPorcentaje(resumen.porcentaje)} color={nivel} />
        <Tarjeta titulo="Bono mensual estimado" valor={formatearMoneda(resumen.bono)} color={nivel} subtitulo="Sobre $4,000 MXN" />
        <Tarjeta titulo="Semanas capturadas" valor={resumen.numeroSemanas} />
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Semanas del mes</h2>
          <button
            type="button"
            onClick={() => exportarEvaluacionesExcel(evaluaciones, mesSeleccionado)}
            disabled={evaluaciones.length === 0}
            className="btn-primario disabled:cursor-not-allowed disabled:opacity-50"
          >
            Exportar Excel
          </button>
        </div>

        {resumen.semanas.length === 0 ? (
          <p className="py-6 text-center text-sm text-gray-500">No hay evaluaciones capturadas para este filtro.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500">
                  <th className="py-2 pr-2 font-medium">Semana</th>
                  <th className="py-2 pr-2 font-medium">Estado</th>
                  <th className="py-2 pr-2 font-medium">Puntos obtenidos</th>
                  <th className="py-2 pr-2 font-medium">Puntos aplicables</th>
                  <th className="py-2 pr-2 font-medium">%</th>
                  <th className="py-2 pr-2 font-medium">Bono estimado</th>
                  <th className="py-2 pr-2 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {resumen.semanas.map((semana) => {
                  const nivelSemana = nivelCumplimiento(semana.porcentaje);
                  return (
                    <tr key={semana.id} className="border-b border-gray-100 last:border-b-0">
                      <td className="py-2 pr-2">{formatearSemana(semana.semana)}</td>
                      <td className="py-2 pr-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                            semana.estado === "completa"
                              ? "bg-green-100 text-green-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {semana.estado === "completa" ? "Completa" : "Borrador"}
                        </span>
                      </td>
                      <td className="py-2 pr-2">{semana.puntosObtenidos}</td>
                      <td className="py-2 pr-2">{semana.puntosAplicables}</td>
                      <td className={`py-2 pr-2 font-medium ${colorTexto(nivelSemana)}`}>
                        {formatearPorcentaje(semana.porcentaje)}
                      </td>
                      <td className="py-2 pr-2">{formatearMoneda(semana.porcentaje * 4000)}</td>
                      <td className="py-2 pr-2 text-right">
                        <button
                          type="button"
                          onClick={() => onEditarSemana(evaluaciones.find((ev) => ev.id === semana.id))}
                          className="text-xs font-medium text-red-700 hover:underline"
                        >
                          Editar
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 font-semibold text-gray-900">Desglose por área</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[500px] text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-gray-500">
                <th className="py-2 pr-2 font-medium">Área</th>
                <th className="py-2 pr-2 font-medium">Puntos obtenidos</th>
                <th className="py-2 pr-2 font-medium">Puntos aplicables</th>
                <th className="py-2 pr-2 font-medium">%</th>
              </tr>
            </thead>
            <tbody>
              {resumen.porArea.map((area) => {
                const nivelArea = nivelCumplimiento(area.porcentaje);
                return (
                  <tr key={area.areaId} className="border-b border-gray-100 last:border-b-0">
                    <td className="py-2 pr-2">{area.nombre}</td>
                    <td className="py-2 pr-2">{area.puntosObtenidos}</td>
                    <td className="py-2 pr-2">{area.puntosAplicables}</td>
                    <td className={`py-2 pr-2 font-medium ${colorTexto(nivelArea)}`}>
                      {area.puntosAplicables > 0 ? formatearPorcentaje(area.porcentaje) : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function colorTexto(nivel) {
  if (nivel === "alto") return "text-green-700";
  if (nivel === "medio") return "text-yellow-700";
  return "text-red-700";
}
