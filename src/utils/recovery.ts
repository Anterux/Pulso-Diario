// Motor de recuperación y sugerencia diaria (Sección 2.B de la spec).
// Función PURA: recibe sueño + FC reposo + entrenamientos recientes y devuelve
// un índice 0-100 con desglose auditable. Sin red, sin reloj global salvo fechas
// pasadas por el llamador vía `fechaHoy`.

import type { Entrenamiento, SaludRecuperacion } from '../models/types';
import { clamp, estimarIntensidad } from './validation';
import { addDays, parseKey, todayKey, toKey } from './dates';

export interface DesgloseRecuperacion {
  /** 0-40 puntos: duración del sueño frente a 8h */
  sueno_duracion: number;
  /** 0-25 puntos: peso del sueño profundo + REM sobre el total */
  sueno_calidad: number;
  /** 0-20 puntos: desviación de la FC en reposo vs. su línea base */
  fc_reposo: number;
  /** 0-15 puntos: carga reciente (últimas 24h penalizan más) */
  carga_reciente: number;
}

export interface ResultadoRecuperacion {
  indice: number; // 0-100
  nivel: 'alta' | 'moderada_alta' | 'moderada_baja' | 'baja';
  etiqueta: string;
  sugerencia: string;
  desglose: DesgloseRecuperacion;
  /** Carga acumulada (minutos x intensidad) de las últimas 72h */
  carga_72h: number;
}

export function cargaDeEntrenamiento(e: Entrenamiento): number {
  return e.duracion_minutos * estimarIntensidad(e.frecuencia_cardiaca_prom, e.intensidad_carga);
}

export function sugerenciaParaNivel(
  nivel: ResultadoRecuperacion['nivel'],
  disciplinaPrincipal: string | null,
): string {
  const disc = disciplinaPrincipal ?? 'entrenar';
  switch (nivel) {
    case 'alta':
      return `Alta recuperación: ideal para intervalos o rodaje largo de ${disc}. Es un buen día para sesión intensa.`;
    case 'moderada_alta':
      return `Recuperación moderada-alta: sesión normal de ${disc} a ritmo controlado. Evita vaciarte del todo.`;
    case 'moderada_baja':
      return `Recuperación moderada-baja: sugerido rodaje suave o recuperación activa. Nada de series exigentes hoy.`;
    default:
      return `Baja recuperación: sugerido descanso o recuperación activa muy ligera. Prioriza dormir bien esta noche.`;
  }
}

export function calcularRecuperacion(opts: {
  suenoHoy: SaludRecuperacion | null;
  historialSueno: SaludRecuperacion[];
  fcReposoHoy: number | null;
  entrenamientos: Entrenamiento[];
  disciplinaPrincipal?: string | null;
  fechaHoy?: string;
}): ResultadoRecuperacion {
  const hoyKey = opts.fechaHoy ?? todayKey();
  const hoy = parseKey(hoyKey);
  const sueno = opts.suenoHoy;

  // --- 1) Duración del sueño (0-40) ---
  const totalMin = sueno?.sueno_total_minutos ?? 0;
  const suenoDuracion = sueno ? Math.round(clamp(totalMin / 480, 0, 1) * 40) : 0;

  // --- 2) Calidad: (profundo + REM) / total, ideal ~45% (0-25) ---
  let suenoCalidad = 0;
  if (sueno && totalMin > 0) {
    const ratio = (sueno.sueno_profundo_minutos + sueno.sueno_rem_minutos) / totalMin;
    suenoCalidad = Math.round(clamp(ratio / 0.45, 0, 1) * 25);
  }

  // --- 3) FC en reposo (0-20): penaliza desviaciones positivas vs. línea base ---
  let fcPuntos = 10; // sin dato: neutro, no castigamos lo que no medimos
  const fcHoy = opts.fcReposoHoy ?? sueno?.fc_reposo ?? null;
  if (fcHoy !== null) {
    const previos = opts.historialSueno
      .filter((s) => s.fecha < hoyKey && s.fc_reposo !== null)
      .slice(-7);
    const base =
      previos.length > 0
        ? previos.reduce((a, s) => a + (s.fc_reposo ?? 0), 0) / previos.length
        : 55; // base de referencia si aún no hay historial
    const desviacion = fcHoy - base;
    fcPuntos = Math.round(clamp(20 - Math.max(0, desviacion) * 2, 0, 20));
  }

  // --- 4) Carga reciente (0-15): la sesión de ayer pesa el doble que la de hace 2-3 días ---
  const hace24h = toKey(addDays(hoy, -1));
  const hace72h = toKey(addDays(hoy, -3));
  let carga24 = 0;
  let carga72 = 0;
  for (const e of opts.entrenamientos) {
    const dia = e.fecha_hora.slice(0, 10);
    if (dia >= hace72h && dia < hoyKey) carga72 += cargaDeEntrenamiento(e);
    if (dia === hace24h) carga24 += cargaDeEntrenamiento(e);
  }
  const penalizacion = Math.max(0, carga24 - 120) / 40 + Math.max(0, carga72 - 400) / 80;
  const cargaPuntos = Math.round(clamp(15 - penalizacion, 0, 15));

  const desglose: DesgloseRecuperacion = {
    sueno_duracion: suenoDuracion,
    sueno_calidad: suenoCalidad,
    fc_reposo: fcPuntos,
    carga_reciente: cargaPuntos,
  };
  const indice = clamp(
    desglose.sueno_duracion + desglose.sueno_calidad + desglose.fc_reposo + desglose.carga_reciente,
    0,
    100,
  );

  const nivel: ResultadoRecuperacion['nivel'] =
    indice >= 80 ? 'alta' : indice >= 60 ? 'moderada_alta' : indice >= 40 ? 'moderada_baja' : 'baja';
  const etiqueta =
    nivel === 'alta'
      ? 'Alta'
      : nivel === 'moderada_alta'
        ? 'Moderada-alta'
        : nivel === 'moderada_baja'
          ? 'Moderada-baja'
          : 'Baja';

  return {
    indice,
    nivel,
    etiqueta,
    sugerencia: sugerenciaParaNivel(nivel, opts.disciplinaPrincipal ?? null),
    desglose,
    carga_72h: Math.round(carga72),
  };
}

/** Regresión lineal simple para proyectar el VO2 max a N días vista. */
export function proyectarVo2Max(
  puntos: { fecha: string; vo2_max: number }[],
  diasVista = 28,
): { actual: number | null; proyectado: number | null; pendientePorSemana: number } {
  const limpios = puntos.filter((p) => Number.isFinite(p.vo2_max) && p.vo2_max > 0);
  if (limpios.length === 0) return { actual: null, proyectado: null, pendientePorSemana: 0 };
  const ordenados = [...limpios].sort((a, b) => a.fecha.localeCompare(b.fecha));
  const actual = ordenados[ordenados.length - 1].vo2_max;
  if (ordenados.length < 3) return { actual, proyectado: actual, pendientePorSemana: 0 };

  const t0 = parseKey(ordenados[0].fecha).getTime();
  const xs = ordenados.map((p) => (parseKey(p.fecha).getTime() - t0) / 86400000);
  const ys = ordenados.map((p) => p.vo2_max);
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let den = 0;
  xs.forEach((x, i) => {
    num += (x - mx) * (ys[i] - my);
    den += (x - mx) ** 2;
  });
  const pendienteDia = den === 0 ? 0 : num / den;
  const ultimoX = xs[n - 1] ?? 0;
  const proyectado = Math.round(clamp(actual + pendienteDia * diasVista, 20, 80) * 10) / 10;
  return { actual, proyectado, pendientePorSemana: pendienteDia * 7 };
}
