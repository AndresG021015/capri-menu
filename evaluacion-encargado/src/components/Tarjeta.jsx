const COLORES = {
  neutro: "bg-white border-gray-200 text-gray-900",
  alto: "bg-green-50 border-green-200 text-green-800",
  medio: "bg-yellow-50 border-yellow-200 text-yellow-800",
  bajo: "bg-red-50 border-red-200 text-red-800",
};

export default function Tarjeta({ titulo, valor, subtitulo, color = "neutro" }) {
  return (
    <div className={`rounded-xl border p-4 shadow-sm ${COLORES[color]}`}>
      <p className="text-sm font-medium opacity-80">{titulo}</p>
      <p className="mt-1 text-2xl font-bold">{valor}</p>
      {subtitulo && <p className="mt-1 text-xs opacity-70">{subtitulo}</p>}
    </div>
  );
}
