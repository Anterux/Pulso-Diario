// Capa de persistencia ABSTRACTA (Sección 5 de la spec).
// La UI y el store solo conocen esta interfaz: hoy implementa almacenamiento
// local en el dispositivo; mañana Supabase/Firebase implementarán lo mismo
// sin tocar las pantallas.
//
// Adaptador futuro (Fase 5, Supabase): crear tabla por `usuarios.id` con RLS
// (regla #4), usar la anon key pública de .env y mapear estos tipos 1:1 a las
// tablas SQL de la Sección 4. Guardar aquí la interfaz, no la implementación.

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AppState } from '../models/types';
import { estadoInicialVacio, perfilPorDefecto } from '../utils/seed';

export interface DatabaseAdapter {
  load(): Promise<AppState>;
  save(state: AppState): Promise<void>;
  clear(): Promise<void>;
}

const CLAVE_LOCAL = 'pulso-diario:v1';

export class LocalDatabaseAdapter implements DatabaseAdapter {
  async load(): Promise<AppState> {
    try {
      const crudo = await AsyncStorage.getItem(CLAVE_LOCAL);
      if (!crudo) return estadoInicialVacio(perfilPorDefecto());
      const parsed = JSON.parse(crudo) as AppState;
      if (!parsed.profile || !Array.isArray(parsed.entrenamientos)) {
        return estadoInicialVacio(perfilPorDefecto());
      }
      return parsed;
    } catch {
      // Datos corruptos en local: mejor empezar limpio que crashear la app.
      return estadoInicialVacio(perfilPorDefecto());
    }
  }

  async save(state: AppState): Promise<void> {
    await AsyncStorage.setItem(CLAVE_LOCAL, JSON.stringify(state));
  }

  async clear(): Promise<void> {
    await AsyncStorage.removeItem(CLAVE_LOCAL);
  }
}

export const database: DatabaseAdapter = new LocalDatabaseAdapter();
