// Utilidades de fechas puras (sin dependencias nativas).

export function toKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function todayKey(): string {
  return toKey(new Date());
}

export function addDays(d: Date, n: number): Date {
  const c = new Date(d);
  c.setDate(c.getDate() + n);
  return c;
}

export function parseKey(key: string): Date {
  const [y, m, day] = key.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, day ?? 1);
}

export function formatFechaLarga(key: string): string {
  return parseKey(key).toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

export function formatFechaCorta(key: string): string {
  return parseKey(key).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' });
}

/** Lunes de la semana que contiene a `d` (inicio de semana para comparativas). */
export function startOfWeek(d: Date): Date {
  const c = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const dow = (c.getDay() + 6) % 7; // lun=0
  return addDays(c, -dow);
}

export function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

export function startOfYear(d: Date): Date {
  return new Date(d.getFullYear(), 0, 1);
}

/** Duración en minutos -> "7h 30m" */
export function formatDuracion(minutos: number): string {
  if (!minutos || minutos < 60) return `${Math.round(minutos)} min`;
  const h = Math.floor(minutos / 60);
  const m = Math.round(minutos % 60);
  return m ? `${h}h ${m}m` : `${h}h`;
}

export function minutosAHoras(minutos: number): string {
  const v = minutos / 60;
  return Number.isInteger(v) ? `${v}h` : `${v.toFixed(1)}h`;
}
