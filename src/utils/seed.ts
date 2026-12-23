// Datos de demostración deterministas (sin Math.random: misma semilla = mismos datos).
// Permiten probar toda la app sin reloj Huawei ni BD remota.

import type { AppState, Entrenamiento, HabitoDia, MetricaHistorica, SaludRecuperacion, Usuario } from '../models/types';
import { ACTIVIDADES_POR_DEFECTO } from '../models/types';
import { addDays, toKey } from './dates';
import { calcularRecuperacion } from './recovery';
import { createId } from './validation';

function lcg(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export function perfilPorDefecto(): Usuario {
  return {
    id: createId(),
    nombre: '',
    disciplinas_principales: ['ciclismo', 'atletismo'],
    metas_diarias: { minutos_estudio: 120, monto_ahorro_diario: 10, km_semanales: 40 },
    preferencias_notificaciones: {
      alerta_matutina: true,
      alertas_reactivas: true,
      alerta_cierre_nocturno: true,
      hora_alerta_matutina: '07:00',
    },
    fecha_creacion: new Date().toISOString(),
  };
}

export function generarDatosDemo(usuarioId: string): Omit<AppState, 'profile' | 'actividades_sugeridas'> {
  const rnd = lcg(20261222);
  const hoy = new Date();
  const entrenamientos: Entrenamiento[] = [];
  const salud: SaludRecuperacion[] = [];
  const metricas: MetricaHistorica[] = [];
  const habitos: HabitoDia[] = [];

  let vo2 = 46;
  for (let i = 20; i >= 0; i--) {
    const fecha = toKey(addDays(hoy, -i));
    const esCiclismo = rnd() > 0.5;
    const entrena = rnd() > 0.3;
    if (entrena) {
      const dur = esCiclismo ? 50 + Math.round(rnd() * 70) : 25 + Math.round(rnd() * 40);
      const km = esCiclismo ? Math.round((dur * (0.35 + rnd() * 0.15)) * 10) / 10 : Math.round((dur * 0.18 + rnd() * 3) * 10) / 10;
      entrenamientos.push({
        id: createId(),
        usuario_id: usuarioId,
        tipo_disciplina: esCiclismo ? ('ciclismo' as const) : ('atletismo' as const),
        fecha_hora: `${fecha}T07:30:00.000Z`,
        duracion_minutos: dur,
        distancia_km: km,
        intensidad_carga: 2 + Math.round(rnd() * 3),
        frecuencia_cardiaca_prom: 128 + Math.round(rnd() * 32),
        frecuencia_cardiaca_max: 152 + Math.round(rnd() * 28),
        ritmo_o_velocidad: esCiclismo ? Math.round((km / (dur / 60)) * 10) / 10 : Math.round((dur / Math.max(km, 0.1)) * 10) / 10,
        cadencia_o_vatios: esCiclismo ? 140 + Math.round(rnd() * 90) : 170 + Math.round(rnd() * 20),
        notas: esCiclismo ? 'Rodaje demo' : 'Series demo',
        origen_datos: 'manual' as const,
      });
    }

    const ligero = 220 + Math.round(rnd() * 70);
    const profundo = 70 + Math.round(rnd() * 60);
    const rem = 70 + Math.round(rnd() * 50);
    salud.push({
      id: createId(),
      usuario_id: usuarioId,
      fecha,
      sueno_total_minutos: ligero + profundo + rem,
      sueno_profundo_minutos: profundo,
      sueno_rem_minutos: rem,
      sueno_ligero_minutos: ligero,
      fc_reposo: 52 + Math.round(rnd() * 7),
      indice_recuperacion: null,
      sugerencia_generada: null,
    });

    vo2 = Math.round((vo2 + (rnd() - 0.42) * 0.4) * 10) / 10;
    metricas.push({
      id: createId(),
      usuario_id: usuarioId,
      fecha,
      vo2_max: vo2,
      pasos_totales: 7000 + Math.round(rnd() * 6000),
      km_acumulados_semana: 0,
      km_acumulados_mes: 0,
      km_acumulados_anio: 0,
    });

    const estudio = rnd() > 0.25 ? 60 + Math.round(rnd() * 120) : 0;
    const ahorra = rnd() > 0.4;
    habitos.push({
      id: createId(),
      usuario_id: usuarioId,
      fecha,
      minutos_estudio: estudio,
      ahorro_registrado: ahorra,
      monto_ahorrado: ahorra ? 10 : null,
      actividades_completadas: ACTIVIDADES_POR_DEFECTO.filter(() => rnd() > 0.45),
      evento_calendario_titulo: rnd() > 0.7 ? 'Entrenamiento planificado' : null,
      tipo_dia_planificado: entrena ? ('entrenamiento' as const) : ('descanso' as const),
    });
  }

  // Recalcular el índice de recuperación de cada noche con el motor real.
  for (const s of salud) {
    const r = calcularRecuperacion({
      suenoHoy: s,
      historialSueno: salud.filter((x) => x.fecha < s.fecha),
      fcReposoHoy: s.fc_reposo,
      entrenamientos,
      disciplinaPrincipal: 'ciclismo/atletismo',
      fechaHoy: s.fecha,
    });
    s.indice_recuperacion = r.indice;
    s.sugerencia_generada = r.sugerencia;
  }
  return { entrenamientos, salud, metricas, habitos };
}

export function estadoInicialVacio(profile: Usuario): AppState {
  return {
    profile,
    entrenamientos: [],
    salud: [],
    metricas: [],
    habitos: [],
    actividades_sugeridas: [...ACTIVIDADES_POR_DEFECTO],
  };
}
