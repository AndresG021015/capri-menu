const OPCIONES = [
  { valor: "si", etiqueta: "Sí", clases: "peer-checked:bg-green-600 peer-checked:border-green-600 peer-checked:text-white" },
  { valor: "no", etiqueta: "No", clases: "peer-checked:bg-red-600 peer-checked:border-red-600 peer-checked:text-white" },
  { valor: "na", etiqueta: "N/A", clases: "peer-checked:bg-gray-500 peer-checked:border-gray-500 peer-checked:text-white" },
];

export default function SelectorRespuesta({ nombre, valor, onChange }) {
  return (
    <div className="flex gap-1.5">
      {OPCIONES.map((opcion) => (
        <label key={opcion.valor} className="cursor-pointer">
          <input
            type="radio"
            name={nombre}
            value={opcion.valor}
            checked={valor === opcion.valor}
            onChange={() => onChange(opcion.valor)}
            className="peer sr-only"
          />
          <span
            className={`inline-block min-w-12 rounded-lg border border-gray-300 px-3 py-1.5 text-center text-sm font-medium text-gray-600 transition-colors ${opcion.clases}`}
          >
            {opcion.etiqueta}
          </span>
        </label>
      ))}
    </div>
  );
}
