// Agregados día/semana/mes/año sobre entrenamientos (comparativas de la spec).

import type { Entrenamiento, HabitoDia } from '../models/types';
import { parseKey, startOfWeek, startOfMonth, startOfYear, toKey } from './dates';

export function kmEnRango(entrenamientos: Entrenamiento[], desde: Date, hasta: Date): number {
  const dKey = toKey(desde);
  const hKey = toKey(hasta);
  return entrenamientos
    .filter((e) => {
      const dia = e.fecha_hora.slice(0, 10);
      return dia >= dKey && dia <= hKey;
    })
    .reduce((a, e) => a + (e.distancia_km || 0), 0);
}

export interface ResumenKm {
  semana: number;
  mes: number;
  anio: number;
  semanaAnterior: number;
}

export function resumenKm(entrenamientos: Entrenamiento[], referencia = new Date()): ResumenKm {
  const hoy = new Date(referencia.getFullYear(), referencia.getMonth(), referencia.getDate());
  const iniSem = startOfWeek(hoy);
  const iniSemAnt = new Date(iniSem);
  iniSemAnt.setDate(iniSemAnt.getDate() - 7);
  const finSemAnt = new Date(iniSem);
  finSemAnt.setDate(finSemAnt.getDate() - 1);
  return {
    semana: kmEnRango(entrenamientos, iniSem, hoy),
    mes: kmEnRango(entrenamientos, startOfMonth(hoy), hoy),
    anio: kmEnRango(entrenamientos, startOfYear(hoy), hoy),
    semanaAnterior: kmEnRango(entrenamientos, iniSemAnt, finSemAnt),
  };
}

export function entrenamientosEnRango(
  entrenamientos: Entrenamiento[],
  desdeKey: string,
  hastaKey: string,
): Entrenamiento[] {
  return entrenamientos
    .filter((e) => {
      const dia = e.fecha_hora.slice(0, 10);
      return dia >= desdeKey && dia <= hastaKey;
    })
    .sort((a, b) => b.fecha_hora.localeCompare(a.fecha_hora));
}

export function minutosEntrenados(entrenamientos: Entrenamiento[], desdeKey: string, hastaKey: string): number {
  return entrenamientosEnRango(entrenamientos, desdeKey, hastaKey).reduce(
    (a, e) => a + (e.duracion_minutos || 0),
    0,
  );
}

/** Racha de días cumpliendo estudio>0 o ahorro, contando hacia atrás desde hoy. */
export function calcularRacha(habitos: HabitoDia[], hoyKey: string): number {
  const porFecha = new Map(habitos.map((h) => [h.fecha, h]));
  let racha = 0;
  const cursor = parseKey(hoyKey);
  // Si hoy aún no registras, la racha no se rompe hasta que termine el día.
  const hoy = porFecha.get(hoyKey);
  if (!hoy || (hoy.minutos_estudio === 0 && !hoy.ahorro_registrado)) {
    cursor.setDate(cursor.getDate() - 1);
  }
  for (;;) {
    const h = porFecha.get(toKey(cursor));
    if (!h || (h.minutos_estudio === 0 && !h.ahorro_registrado)) break;
    racha += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return racha;
}

/** Suma ahorrada en un mes (mes en base 0, como Date.getMonth()). */
export function sumaAhorroMes(habitos: HabitoDia[], anio: number, mes: number): number {
  return habitos
    .filter((h) => {
      const d = parseKey(h.fecha);
      return d.getFullYear() === anio && d.getMonth() === mes && h.ahorro_registrado;
    })
    .reduce((a, h) => a + (h.monto_ahorrado ?? 0), 0);
}
