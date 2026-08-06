// Utilidades para trabajar con semanas ISO (formato del <input type="week">, ej. "2026-W05")
// y meses (formato del <input type="month">, ej. "2026-01").

const DIAS_MS = 24 * 60 * 60 * 1000;

function fechaInicioSemanaISO(anio, semana) {
  // 4 de enero siempre cae en la semana ISO 1.
  const cuatroEnero = new Date(Date.UTC(anio, 0, 4));
  const diaSemana = cuatroEnero.getUTCDay() || 7; // lunes=1 ... domingo=7
  const inicioSemana1 = new Date(cuatroEnero.getTime() - (diaSemana - 1) * DIAS_MS);
  return new Date(inicioSemana1.getTime() + (semana - 1) * 7 * DIAS_MS);
}

export function formatearSemana(semanaISO) {
  if (!semanaISO) return "";
  const match = /^(\d{4})-W(\d{2})$/.exec(semanaISO);
  if (!match) return semanaISO;

  const anio = Number(match[1]);
  const semana = Number(match[2]);
  const inicio = fechaInicioSemanaISO(anio, semana);
  const fin = new Date(inicio.getTime() + 6 * DIAS_MS);

  const formato = new Intl.DateTimeFormat("es-MX", { day: "2-digit", month: "short" });
  return `Semana ${semana} (${formato.format(inicio)} – ${formato.format(fin)})`;
}

export function formatearMes(mesISO) {
  if (!mesISO) return "";
  const match = /^(\d{4})-(\d{2})$/.exec(mesISO);
  if (!match) return mesISO;

  const fecha = new Date(Number(match[1]), Number(match[2]) - 1, 1);
  const formato = new Intl.DateTimeFormat("es-MX", { month: "long", year: "numeric" });
  const texto = formato.format(fecha);
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function mesActual() {
  const hoy = new Date();
  return `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}`;
}

export function semanaActual() {
  const hoy = new Date();
  const inicioAnio = new Date(Date.UTC(hoy.getFullYear(), 0, 1));
  const diasTranscurridos = Math.floor((hoy - inicioAnio) / DIAS_MS);
  const semana = Math.ceil((diasTranscurridos + inicioAnio.getUTCDay() + 1) / 7);
  return `${hoy.getFullYear()}-W${String(semana).padStart(2, "0")}`;
}
