// Validación y saneamiento de entradas (regla de seguridad #5 de la spec):
// nunca confiar en lo tecleado ni en lo que venga de una API externa.

export function parseNumero(texto: string): number | null {
  const limpio = texto.trim().replace(',', '.').replace(/[^0-9.\-]/g, '');
  if (!limpio) return null;
  const n = Number(limpio);
  return Number.isFinite(n) ? n : null;
}

export function clamp(valor: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, valor));
}

/** Entero acotado; devuelve null si el texto no es un número válido. */
export function parseEnteroAcotado(texto: string, min: number, max: number): number | null {
  const n = parseNumero(texto);
  if (n === null) return null;
  return Math.round(clamp(n, min, max));
}

export function parseFlotanteAcotado(texto: string, min: number, max: number): number | null {
  const n = parseNumero(texto);
  if (n === null) return null;
  return Math.round(clamp(n, min, max) * 100) / 100;
}

/** Recorta, colapsa espacios y limita longitud para notas/títulos. */
export function sanearTexto(texto: string, max = 280): string {
  return texto.replace(/\s+/g, ' ').trim().slice(0, max);
}

/** Escala de esfuerzo manual 1-5; si falta, se estima por FC media. */
export function estimarIntensidad(fcProm: number | null, declarada: number | null): number {
  if (declarada !== null && declarada >= 1 && declarada <= 5) return declarada;
  if (fcProm === null) return 3;
  if (fcProm < 110) return 1;
  if (fcProm < 130) return 2;
  if (fcProm < 150) return 3;
  if (fcProm < 168) return 4;
  return 5;
}

export function createId(): string {
  // Suficiente para IDs locales v1; al migrar a Supabase serán UUIDs del servidor.
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
