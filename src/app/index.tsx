import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { useApp } from '../store/AppContext';
import { Card, ProgressBar, SectionTitle, Stat } from '../components/ui';
import { RecoveryRing } from '../components/RecoveryRing';
import { WidgetPreview } from '../components/WidgetPreview';
import { colors, spacing } from '../config/theme';
import { calcularRecuperacion, proyectarVo2Max } from '../utils/recovery';
import { resumenKm, calcularRacha } from '../utils/aggregates';
import { formatDuracion, formatFechaLarga, minutosAHoras, todayKey } from '../utils/dates';

export default function Dashboard() {
  const { state } = useApp();
  const hoy = todayKey();
  const { profile, entrenamientos, salud, metricas, habitos } = state;

  const suenoHoy = useMemo(
    () => [...salud].sort((a, b) => b.fecha.localeCompare(a.fecha))[0] ?? null,
    [salud],
  );
  const metricaHoy = useMemo(
    () => [...metricas].sort((a, b) => b.fecha.localeCompare(a.fecha))[0] ?? null,
    [metricas],
  );
  const rec = useMemo(
    () =>
      calcularRecuperacion({
        suenoHoy,
        historialSueno: salud,
        fcReposoHoy: suenoHoy?.fc_reposo ?? null,
        entrenamientos,
        disciplinaPrincipal: profile.disciplinas_principales.join('/'),
        fechaHoy: suenoHoy?.fecha ?? hoy,
      }),
    [suenoHoy, salud, entrenamientos, profile.disciplinas_principales, hoy],
  );
  const km = useMemo(() => resumenKm(entrenamientos), [entrenamientos]);
  const vo2 = useMemo(
    () => proyectarVo2Max(metricas.filter((m) => m.vo2_max !== null).map((m) => ({ fecha: m.fecha, vo2_max: m.vo2_max as number }))),
    [metricas],
  );
  const habitoHoy = habitos.find((h) => h.fecha === hoy);
  const recientes = useMemo(
    () => [...entrenamientos].sort((a, b) => b.fecha_hora.localeCompare(a.fecha_hora)).slice(0, 3),
    [entrenamientos],
  );
  const racha = calcularRacha(habitos, hoy);
  const deltaSemana = km.semana - km.semanaAnterior;
  const sinDatos = entrenamientos.length === 0 && salud.length === 0;
  const saludo = profile.nombre ? `Hola, ${profile.nombre.split(' ')[0]}` : 'Tu día en Pulso Diario';

  return (
    <ScrollView style={styles.fondo} contentContainerStyle={styles.contenido}>
      <Text style={styles.fecha}>{formatFechaLarga(hoy)}</Text>
      <Text style={styles.titulo}>{saludo}</Text>

      {!profile.nombre ? (
        <Card style={styles.avisoOnboarding}>
          <Text style={styles.avisoTitulo}>Completa tu onboarding</Text>
          <Text style={styles.avisoTexto}>
            Pon tu nombre, disciplinas y metas en Ajustes para personalizar la sugerencia diaria y el widget.
          </Text>
          <Link href="/ajustes" asChild>
            <Pressable style={styles.avisoBoton}><Text style={styles.avisoBotonTexto}>Configurar perfil</Text></Pressable>
          </Link>
        </Card>
      ) : null}

      <Card>
        <SectionTitle titulo="Recuperación y sugerencia diaria" subtitulo="Cruza tu último sueño, FC en reposo y la carga de los últimos 3 días." />
        <View style={styles.recRow}>
          <RecoveryRing indice={rec.indice} />
          <View style={{ flex: 1, marginLeft: spacing.md }}>
            <Text style={styles.nivel}>{rec.etiqueta}</Text>
            <Text style={styles.sugerencia}>{rec.sugerencia}</Text>
            {habitoHoy?.tipo_dia_planificado ? (
              <Text style={styles.planHoy}>Plan de hoy: {habitoHoy.tipo_dia_planificado.replace('_', ' ')}</Text>
            ) : null}
          </View>
        </View>
        <View style={styles.desglose}>
          <Text style={styles.desgloseTxt}>Sueño {rec.desglose.sueno_duracion}/40 · Calidad {rec.desglose.sueno_calidad}/25 · FC reposo {rec.desglose.fc_reposo}/20 · Carga {rec.desglose.carga_reciente}/15</Text>
        </View>
      </Card>

      <Card>
        <View style={styles.statsGrid}>
          <Stat etiqueta="VO₂ max" valor={vo2.actual !== null ? `${vo2.actual}` : '—'} detalle={vo2.proyectado !== null ? `Proyección 4 sem: ${vo2.proyectado}` : 'Sin datos aún'} />
          <Stat etiqueta="Sueño (última noche)" valor={suenoHoy ? minutosAHoras(suenoHoy.sueno_total_minutos) : '—'} detalle={suenoHoy ? `FC reposo ${suenoHoy.fc_reposo ?? '—'} lpm` : 'Registra en Registrar'} />
          <Stat etiqueta="Km esta semana" valor={km.semana.toFixed(1)} detalle={`${deltaSemana >= 0 ? '+' : ''}${deltaSemana.toFixed(1)} vs sem. anterior · Meta ${profile.metas_diarias.km_semanales} km`} />
          <Stat etiqueta="Km este año" valor={km.anio.toFixed(1)} detalle={`${km.mes.toFixed(1)} km este mes`} />
        </View>
        <View style={{ marginTop: spacing.sm }}>
          <ProgressBar valor={km.semana} max={Math.max(profile.metas_diarias.km_semanales, 1)} />
        </View>
      </Card>

      <Card>
        <SectionTitle titulo="Hábitos de hoy" subtitulo={racha > 0 ? `🔥 Racha de ${racha} día${racha === 1 ? '' : 's'}` : 'Registra estudio y ahorro para encender tu racha.'} />
        <View style={styles.statsGrid}>
          <Stat etiqueta="Estudio" valor={habitoHoy ? formatDuracion(habitoHoy.minutos_estudio) : '0 min'} detalle={`Meta ${formatDuracion(profile.metas_diarias.minutos_estudio)}`} />
          <Stat etiqueta="Ahorro" valor={habitoHoy?.ahorro_registrado ? `${habitoHoy.monto_ahorrado ?? 0}` : '—'} detalle={habitoHoy?.ahorro_registrado ? 'Registrado hoy ✓' : `Meta ${profile.metas_diarias.monto_ahorro_diario}`} />
        </View>
        {metricaHoy?.pasos_totales ? (
          <Text style={styles.aux}>👣 {metricaHoy.pasos_totales.toLocaleString('es-ES')} pasos registrados</Text>
        ) : null}
      </Card>

      <SectionTitle titulo="Widget de pantalla principal" subtitulo="Así se verá en tu inicio (compacto/detallado)." />
      <WidgetPreview
        indice={rec.indice}
        etiquetaRecuperacion={rec.etiqueta}
        suenoTexto={suenoHoy ? minutosAHoras(suenoHoy.sueno_total_minutos) : '—'}
        vo2Texto={vo2.actual !== null ? `${vo2.actual}` : '—'}
        kmSemana={km.semana}
        sugerencia={rec.sugerencia}
      />

      <SectionTitle titulo="Entrenamientos recientes" />
      {sinDatos ? (
        <Card>
          <Text style={styles.vacio}>
            Aún no hay datos. Registra tu primer entrenamiento/sueño a mano, o carga los datos demo desde Ajustes para ver la app en acción.
          </Text>
        </Card>
      ) : recientes.length === 0 ? (
        <Card><Text style={styles.vacio}>Sin entrenamientos todavía.</Text></Card>
      ) : (
        recientes.map((e) => (
          <Card key={e.id} style={styles.entrenamientoCard}>
            <View style={styles.entrenamientoTop}>
              <Text style={styles.entrenamientoTipo}>{e.tipo_disciplina === 'ciclismo' ? '🚴' : e.tipo_disciplina === 'atletismo' ? '🏃' : '🏋️'} {e.tipo_disciplina}</Text>
              <Text style={styles.entrenamientoFecha}>{e.fecha_hora.slice(0, 10)} · {e.origen_datos === 'manual' ? 'Manual' : 'Huawei'}</Text>
            </View>
            <Text style={styles.entrenamientoDetalle}>
              {formatDuracion(e.duracion_minutos)} · {e.distancia_km.toFixed(1)} km{e.frecuencia_cardiaca_prom ? ` · FC ${e.frecuencia_cardiaca_prom} lpm` : ''}
            </Text>
          </Card>
        ))
      )}

      <View style={styles.acciones}>
        <Link href="/registrar" asChild>
          <Pressable style={styles.botonPrimario}><Text style={styles.botonPrimarioTexto}>+ Registrar hoy</Text></Pressable>
        </Link>
        <Link href="/calendario" asChild>
          <Pressable style={styles.botonSecundario}><Text style={styles.botonSecundarioTexto}>Ver mi plan</Text></Pressable>
        </Link>
      </View>
      <Link href="/analitica" asChild>
        <Pressable style={styles.botonSecundario}><Text style={styles.botonSecundarioTexto}>Ir a Analítica</Text></Pressable>
      </Link>
      <View style={{ height: 12 }} />
      <Text style={styles.pie}>Datos 100% locales en este dispositivo. Sin telemetría ni rastreadores.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: colors.fondo },
  contenido: { padding: spacing.md, paddingBottom: spacing.xl },
  fecha: { color: colors.textoSecundario, fontSize: 13, textTransform: 'capitalize', marginTop: spacing.sm },
  titulo: { color: colors.texto, fontSize: 26, fontWeight: '900', marginBottom: spacing.md, marginTop: 2 },
  avisoOnboarding: { borderColor: colors.acento },
  avisoTitulo: { color: colors.texto, fontWeight: '800', fontSize: 15 },
  avisoTexto: { color: colors.textoSecundario, fontSize: 13, marginTop: 4, lineHeight: 19 },
  avisoBoton: { marginTop: 10, alignSelf: 'flex-start', backgroundColor: colors.acento, borderRadius: 999, paddingVertical: 8, paddingHorizontal: 14 },
  avisoBotonTexto: { color: '#06281B', fontWeight: '800', fontSize: 13 },
  recRow: { flexDirection: 'row', alignItems: 'center' },
  nivel: { color: colors.texto, fontSize: 18, fontWeight: '800' },
  sugerencia: { color: colors.textoSecundario, fontSize: 13, lineHeight: 19, marginTop: 4 },
  planHoy: { color: colors.acento, fontSize: 12, fontWeight: '700', marginTop: 8, textTransform: 'capitalize' },
  desglose: { marginTop: spacing.sm, borderTopColor: colors.tarjetaBorde, borderTopWidth: 1, paddingTop: spacing.sm },
  desgloseTxt: { color: colors.textoSecundario, fontSize: 11, lineHeight: 17 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  aux: { color: colors.textoSecundario, fontSize: 13, marginTop: spacing.sm },
  vacio: { color: colors.textoSecundario, fontSize: 14, lineHeight: 20 },
  entrenamientoCard: { paddingVertical: 12 },
  entrenamientoTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  entrenamientoTipo: { color: colors.texto, fontWeight: '700', fontSize: 15, textTransform: 'capitalize' },
  entrenamientoFecha: { color: colors.textoSecundario, fontSize: 12 },
  entrenamientoDetalle: { color: colors.textoSecundario, fontSize: 13, marginTop: 4 },
  acciones: { gap: 10, marginTop: spacing.sm, marginBottom: 10 },
  botonPrimario: { backgroundColor: colors.acento, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  botonPrimarioTexto: { color: '#06281B', fontWeight: '800', fontSize: 15 },
  botonSecundario: { borderColor: colors.tarjetaBorde, borderWidth: 1, borderRadius: 14, paddingVertical: 13, alignItems: 'center' },
  botonSecundarioTexto: { color: colors.texto, fontWeight: '700', fontSize: 14 },
  pie: { color: colors.textoSecundario, fontSize: 11, textAlign: 'center', lineHeight: 16 },
});
