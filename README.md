# Pulso Diario 🏃🚴

App móvil personal de seguimiento diario, rendimiento deportivo (ciclismo y
atletismo) y analítica predictiva de recuperación. Open source y *local-first*:
en la v1 todos los datos viven solo en tu teléfono.

Construida con **React Native + Expo (SDK 58) + TypeScript + Expo Router**.

> Estado: **MVP v1 funcional** — registro manual + datos demo, sin backend.
> Huawei Health Kit y Supabase quedan preparados como Fase 5 (ver más abajo).

---

## Qué hace hoy

| Pantalla | Qué incluye |
|---|---|
| **Inicio** (Dashboard) | Índice de recuperación con sugerencia del día, VO₂ max + proyección, sueño/FC reposo, km semana/mes/año vs. meta, hábitos de hoy, racha, entrenamientos recientes y vista previa del widget |
| **Analítica** | Desglose del índice (sueño 40 + calidad 25 + FC reposo 20 + carga 15), carga y sueño de 7 días, proyección de VO₂ max por regresión lineal, volumen acumulado y lectura automática |
| **Registrar** | Entrenamiento manual (disciplina, duración, distancia, FC prom/máx, ritmo/velocidad, cadencia/vatios, intensidad 1–5), sueño por fases o total, y hábitos del día con checklist |
| **Plan** | Calendario **interno y privado** (no toca el calendario del teléfono): tipo de día planificado, evento, estudio y ahorro por día, racha y ahorro del mes |
| **Ajustes** | Onboarding (nombre, disciplinas, metas de estudio/ahorro/km), preferencias de notificaciones, estado de Huawei y de la BD, métrica manual de hoy, checklist editable, datos demo, exportación JSON y borrado total |

### Motor de recuperación (`src/utils/recovery.ts`)
Función pura y auditable que puntúa 0–100 cruzando:
- **Duración del sueño** (0–40): minutos frente a 8 h.
- **Calidad del sueño** (0–25): peso de sueño profundo + REM (ideal ≈45 %).
- **FC en reposo** (0–20): desviación frente a tu línea base de 7 días.
- **Carga reciente** (0–15): minutos × intensidad de las últimas 24–72 h.

Si el sueño puntúa bajo, la pantalla lo dice en vez de inventar datos. Sin
sueño registrado no hay recuperación alta "de regalo".

## Cómo ejecutarla en tu Android

Requisitos: Node.js ≥ 20 y la app **Expo Go** en tu teléfono (mismo Wi-Fi que el PC).

```powershell
npm.cmd install   # solo la primera vez (en Windows la política de scripts bloquea npm.ps1)
npm.cmd start     # o: npx.cmd expo start
```

Escanea el QR con Expo Go. Todas las dependencias nativas usadas
(expo-router, async-storage, svg, screens…) ya están en Expo Go: **no necesitas
Android Studio ni compilar nada** para esta v1.

Para verla rápido sin teclear nada: **Ajustes → «Cargar datos demo (21 días)»**.

Otros comandos: `npm.cmd run android` (abre en emulador si tuvieras uno),
`npm.cmd run web`, `npm.cmd run typecheck`.

## Estructura (según la spec §5)

```text
.
├── .env.example            # Plantilla de variables (jAMÁS subir .env)
├── docs/supabase-schema.sql# Tablas + RLS para la Fase 5
└── src/
    ├── app/                # Rutas Expo Router: index, analitica, registrar, calendario, ajustes
    ├── config/             # env.ts (variables) y theme.ts (tema oscuro)
    ├── models/types.ts     # Usuario, Entrenamiento, SaludRecuperacion, MetricaHistorica, HabitoDia
    ├── services/
    │   ├── database.ts     # Interfaz DatabaseAdapter + implementación local (AsyncStorage)
    │   └── huawei.ts       # Adaptador Huawei (mock honesto, contrato Fase 5)
    ├── store/AppContext.tsx# Estado global + persistencia
    ├── components/         # UI, RecoveryRing (SVG), WidgetPreview
    └── utils/              # recovery.ts, aggregates.ts, dates.ts, validation.ts, seed.ts
```

## Privacidad y seguridad (spec §6)

- Cero telemetría, cero rastreadores, cero acceso a calendario/contactos.
- Ningún secreto en el código: todo va por `.env` (en `.gitignore`); el repo
  solo trae `.env.example`.
- Validación/saneamiento de entradas en `src/utils/validation.ts`.
- Los tokens de Huawei **nunca** irían en la app: OAuth se haría vía un
  backend proxy propio (ver Fase 5).

## Fase 5 (pendiente, requiere tus cuentas)

1. **Huawei Health Kit**: necesitas cuenta de desarrollador en Huawei
   (AppGallery Connect), activar Health Kit y superar la revisión de scopes.
   El GT 5/GT 6 no entrega datos a apps directamente: se consultan vía API
   REST con OAuth, y el *client-secret* debe vivir en un backend tuyo.
   El contrato ya está en `src/services/huawei.ts`.
2. **Supabase**: crea el proyecto, ejecuta `docs/supabase-schema.sql`
   (incluye RLS por usuario) y rellena `.env` con
   `EXPO_PUBLIC_SUPABASE_URL` y `EXPO_PUBLIC_SUPABASE_ANON_KEY` (la anon key es
   pública por diseño; la seguridad la dan las políticas RLS).
3. **Widget real en pantalla de inicio**: requiere *development build*
   (EAS Build), no Expo Go. El diseño compacto/detallado ya está prototipado
   en `src/components/WidgetPreview.tsx`.
4. **Notificaciones reales** (matutina/reactiva/nocturna): también requieren
   development build; hoy son preferencias guardadas.

## Publicar en GitHub (cuando tú quieras)

```powershell
# 1) Crea un repo vacío en github.com (nombre sugerido: pulso-diario, público u privado)
git remote add origin https://github.com/TU_USUARIO/pulso-diario.git
git add -A
git commit -m "Pulso Diario MVP v1: Expo + motor de recuperación local-first"
git branch -M main
git push -u origin main
```

Verifica antes de pushear que `.env` no está en el commit (`git status`).

## Licencia

Ver `LICENSE`. Proyecto personal/open source: clónalo y conecta tu propia
base de datos mediante `.env`.
