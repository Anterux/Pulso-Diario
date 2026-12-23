// Tema visual: oscuro, limpio, acentos sutiles (Sección 2.E de la spec).

export const colors = {
  fondo: '#0B0F14',
  tarjeta: '#151B24',
  tarjetaBorde: '#232E3D',
  texto: '#EEF2F7',
  textoSecundario: '#9AA7B8',
  acento: '#34D399', // verde recuperación
  acentoCiclismo: '#38BDF8',
  acentoAtletismo: '#FBBF24',
  peligro: '#F87171',
  advertencia: '#FB923C',
  track: '#1E293B',
} as const;

export const spacing = { xs: 6, sm: 10, md: 16, lg: 22, xl: 28 } as const;

export const radius = { sm: 10, md: 14, lg: 18, xl: 24 } as const;
