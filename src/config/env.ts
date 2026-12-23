// Configuración por variables de entorno (reglas de seguridad #1 y #3).
// En Expo, solo las variables EXPO_PUBLIC_* llegan a la app y son PÚBLICAS por
// diseño (van en el bundle). Úsalas para la URL/key "anon" de Supabase, NUNCA
// para secretos de servidor ni el client-secret de OAuth de Huawei: ese secreto
// debe vivir en un backend propio que haga de proxy (Fase 5).
//
// Copia .env.example -> .env y rellena. En v1 (local) todo puede quedar vacío.

export const env = {
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
  huaweiAppId: process.env.EXPO_PUBLIC_HUAWEI_APP_ID ?? '',
} as const;

export const tieneBackendRemoto = Boolean(env.supabaseUrl && env.supabaseAnonKey);
export const tieneHuaweiConfigurado = Boolean(env.huaweiAppId);
