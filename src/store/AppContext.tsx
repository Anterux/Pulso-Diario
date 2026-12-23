import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type {
  AppState,
  Entrenamiento,
  HabitoDia,
  SaludRecuperacion,
  Usuario,
} from '../models/types';
import { database } from '../services/database';
import { estadoInicialVacio, generarDatosDemo, perfilPorDefecto } from '../utils/seed';
import { todayKey } from '../utils/dates';
import { calcularRecuperacion } from '../utils/recovery';

interface AppContextValue {
  state: AppState;
  cargando: boolean;
  guardarPerfil: (profile: Usuario) => void;
  agregarEntrenamiento: (e: Entrenamiento) => void;
  eliminarEntrenamiento: (id: string) => void;
  guardarSueno: (s: SaludRecuperacion) => void;
  guardarHabito: (h: HabitoDia) => void;
  guardarActividadesSugeridas: (actividades: string[]) => void;
  cargarDatosDemo: () => void;
  borrarTodo: () => void;
  upsertMetricaHoy: (parcial: { vo2_max?: number | null; pasos_totales?: number | null }) => void;
}

const Ctx = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => estadoInicialVacio(perfilPorDefecto()));
  const [cargando, setCargando] = useState(true);
  const cargado = useRef(false);

  useEffect(() => {
    let activo = true;
    database
      .load()
      .then((s) => {
        if (!activo) return;
        setState(s);
      })
      .finally(() => {
        if (activo) {
          cargado.current = true;
          setCargando(false);
        }
      });
    return () => {
      activo = false;
    };
  }, []);

  useEffect(() => {
    if (!cargado.current || cargando) return;
    database.save(state).catch(() => undefined);
  }, [state, cargando]);

  const guardarPerfil = useCallback((profile: Usuario) => {
    setState((prev) => ({ ...prev, profile }));
  }, []);

  const agregarEntrenamiento = useCallback((e: Entrenamiento) => {
    setState((prev) => ({ ...prev, entrenamientos: [e, ...prev.entrenamientos] }));
  }, []);

  const eliminarEntrenamiento = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      entrenamientos: prev.entrenamientos.filter((x) => x.id !== id),
    }));
  }, []);

  const guardarSueno = useCallback((s: SaludRecuperacion) => {
    setState((prev) => {
      const sinEste = prev.salud.filter((x) => x.fecha !== s.fecha);
      const conEste = [...sinEste, s].sort((a, b) => a.fecha.localeCompare(b.fecha));
      const rec = calcularRecuperacion({
        suenoHoy: s,
        historialSueno: conEste,
        fcReposoHoy: s.fc_reposo,
        entrenamientos: prev.entrenamientos,
        disciplinaPrincipal: prev.profile.disciplinas_principales.join('/'),
      });
      const enriquecido = { ...s, indice_recuperacion: rec.indice, sugerencia_generada: rec.sugerencia };
      return {
        ...prev,
        salud: conEste.map((x) => (x.fecha === s.fecha ? enriquecido : x)),
      };
    });
  }, []);

  const guardarHabito = useCallback((h: HabitoDia) => {
    setState((prev) => {
      const existe = prev.habitos.some((x) => x.fecha === h.fecha);
      const habitos = existe
        ? prev.habitos.map((x) => (x.fecha === h.fecha ? h : x))
        : [...prev.habitos, h];
      return { ...prev, habitos };
    });
  }, []);

  const guardarActividadesSugeridas = useCallback((actividades: string[]) => {
    setState((prev) => ({ ...prev, actividades_sugeridas: actividades }));
  }, []);

  const cargarDatosDemo = useCallback(() => {
    setState((prev) => {
      const demo = generarDatosDemo(prev.profile.id);
      return {
        ...prev,
        entrenamientos: demo.entrenamientos,
        salud: demo.salud,
        metricas: demo.metricas,
        habitos: demo.habitos,
      };
    });
  }, []);

  const borrarTodo = useCallback(() => {
    const profile = perfilPorDefecto();
    setState(estadoInicialVacio(profile));
  }, []);

  const upsertMetricaHoy = useCallback((parcial: { vo2_max?: number | null; pasos_totales?: number | null }) => {
    setState((prev) => {
      const hoy = todayKey();
      const idx = prev.metricas.findIndex((m) => m.fecha === hoy);
      if (idx >= 0) {
        const metricas = [...prev.metricas];
        metricas[idx] = { ...metricas[idx], ...parcial };
        return { ...prev, metricas };
      }
      return {
        ...prev,
        metricas: [
          ...prev.metricas,
          {
            id: `${hoy}-metrica`,
            usuario_id: prev.profile.id,
            fecha: hoy,
            vo2_max: parcial.vo2_max ?? null,
            pasos_totales: parcial.pasos_totales ?? null,
            km_acumulados_semana: 0,
            km_acumulados_mes: 0,
            km_acumulados_anio: 0,
          },
        ],
      };
    });
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      cargando,
      guardarPerfil,
      agregarEntrenamiento,
      eliminarEntrenamiento,
      guardarSueno,
      guardarHabito,
      guardarActividadesSugeridas,
      cargarDatosDemo,
      borrarTodo,
      upsertMetricaHoy,
    }),
    [
      state,
      cargando,
      guardarPerfil,
      agregarEntrenamiento,
      eliminarEntrenamiento,
      guardarSueno,
      guardarHabito,
      guardarActividadesSugeridas,
      cargarDatosDemo,
      borrarTodo,
      upsertMetricaHoy,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useApp debe usarse dentro de <AppProvider>');
  return ctx;
}
