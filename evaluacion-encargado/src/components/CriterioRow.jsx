import SelectorRespuesta from "./SelectorRespuesta";

export default function CriterioRow({ criterio, valor, onChange }) {
  return (
    <div className="flex flex-col gap-2 border-b border-gray-100 py-3 last:border-b-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
      <div className="flex-1">
        <p className="text-sm text-gray-800">{criterio.texto}</p>
        <p className="text-xs text-gray-400">{criterio.puntos} pts</p>
        <input
          type="text"
          value={valor.observacion}
          onChange={(e) => onChange({ ...valor, observacion: e.target.value })}
          placeholder="Observación (opcional)"
          className="mt-2 w-full rounded-md border border-gray-200 px-2 py-1 text-sm text-gray-700 placeholder:text-gray-400 focus:border-gray-400 focus:outline-none sm:max-w-sm"
        />
      </div>
      <div className="sm:pt-0.5">
        <SelectorRespuesta
          nombre={criterio.id}
          valor={valor.respuesta}
          onChange={(respuesta) => onChange({ ...valor, respuesta })}
        />
      </div>
    </div>
  );
}
