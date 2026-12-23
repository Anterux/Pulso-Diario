// Modelos basados en la sección 4 "Arquitectura de Base de Datos" de la spec.
// Mismos nombres de campo (snake_case) para mapear 1:1 a Supabase/PostgreSQL
// cuando se conecte una BD remota en la Fase 5.

export type Disciplina = 'ciclismo' | 'atletismo' | 'otro';
export type OrigenDatos = 'huawei_watch' | 'manual';
export type TipoDiaPlanificado = 'entrenamiento' | 'descanso' | 'recuperacion_activa';

export interface MetasDiarias {
  minutos_estudio: number;
  monto_ahorro_diario: number;
  km_semanales: number;
}

export interface PreferenciasNotificaciones {
  alerta_matutina: boolean;
  alertas_reactivas: boolean;
  alerta_cierre_nocturno: boolean;
  /** "HH:mm" hora preferida de la alerta matutina, ej: "07:00" */
  hora_alerta_matutina: string;
}

export interface Usuario {
  id: string;
  nombre: string;
  disciplinas_principales: Disciplina[];
  metas_diarias: MetasDiarias;
  preferencias_notificaciones: PreferenciasNotificaciones;
  fecha_creacion: string; // ISO timestamp
}

export interface Entrenamiento {
  id: string;
  usuario_id: string;
  tipo_disciplina: Disciplina;
  fecha_hora: string; // ISO timestamp
  duracion_minutos: number;
  distancia_km: number;
  /** Escala de carga/esfuerzo 1-5 si es manual; derivada de FC si viene del reloj */
  intensidad_carga: number;
  frecuencia_cardiaca_prom: number | null;
  frecuencia_cardiaca_max: number | null;
  /** min/km en atletismo o km/h en ciclismo, según disciplina */
  ritmo_o_velocidad: number | null;
  /** rpm en atletismo (cadencia) o vatios en ciclismo */
  cadencia_o_vatios: number | null;
  notas: string;
  origen_datos: OrigenDatos;
}

export interface SaludRecuperacion {
  id: string;
  usuario_id: string;
  fecha: string; // YYYY-MM-DD
  sueno_total_minutos: number;
  sueno_profundo_minutos: number;
  sueno_rem_minutos: number;
  sueno_ligero_minutos: number;
  fc_reposo: number | null;
  /** 0-100, calculado por el motor predictivo (src/utils/recovery.ts) */
  indice_recuperacion: number | null;
  sugerencia_generada: string | null;
}

export interface MetricaHistorica {
  id: string;
  usuario_id: string;
  fecha: string; // YYYY-MM-DD
  vo2_max: number | null;
  pasos_totales: number | null;
  km_acumulados_semana: number;
  km_acumulados_mes: number;
  km_acumulados_anio: number;
}

export interface HabitoDia {
  id: string;
  usuario_id: string;
  fecha: string; // YYYY-MM-DD
  minutos_estudio: number;
  ahorro_registrado: boolean;
  monto_ahorrado: number | null;
  actividades_completadas: string[];
  evento_calendario_titulo: string | null;
  tipo_dia_planificado: TipoDiaPlanificado | null;
}

export interface AppState {
  profile: Usuario;
  entrenamientos: Entrenamiento[];
  salud: SaludRecuperacion[];
  metricas: MetricaHistorica[];
  habitos: HabitoDia[];
  /** Actividades sugeridas en la checklist diaria (editables en Hábitos) */
  actividades_sugeridas: string[];
}

export const ACTIVIDADES_POR_DEFECTO: string[] = [
  'Estudiar la meta diaria',
  'Entrenar según el plan',
  'Registrar el ahorro',
  'Leer 10 minutos',
  'Dormir 8 horas',
];
