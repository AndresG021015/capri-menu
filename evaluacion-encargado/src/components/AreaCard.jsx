import { useState } from "react";
import CriterioRow from "./CriterioRow";

export default function AreaCard({ area, respuestas, onChange }) {
  const [abierta, setAbierta] = useState(true);

  const respondidos = area.criterios.filter((c) => respuestas[c.id]?.respuesta).length;
  const puntosObtenidos = area.criterios.reduce((acc, c) => {
    return respuestas[c.id]?.respuesta === "si" ? acc + c.puntos : acc;
  }, 0);

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <button
        type="button"
        onClick={() => setAbierta((v) => !v)}
        className="flex w-full items-center justify-between gap-3 bg-gray-50 px-4 py-3 text-left"
      >
        <div>
          <h3 className="font-semibold text-gray-900">{area.nombre}</h3>
          <p className="text-xs text-gray-500">
            {respondidos}/{area.criterios.length} respondidos · {puntosObtenidos}/{area.puntosMaximos} pts
          </p>
        </div>
        <span className="text-gray-400">{abierta ? "▲" : "▼"}</span>
      </button>

      {abierta && (
        <div className="divide-y divide-gray-100 px-4">
          {area.criterios.map((criterio) => (
            <CriterioRow
              key={criterio.id}
              criterio={criterio}
              valor={respuestas[criterio.id] ?? { respuesta: null, observacion: "" }}
              onChange={(valor) => onChange(criterio.id, valor)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
