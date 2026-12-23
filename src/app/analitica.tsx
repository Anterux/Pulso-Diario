import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useApp } from '../store/AppContext';
import { Card, MiniBarChart, ProgressBar, SectionTitle, Stat } from '../components/ui';
import { RecoveryRing } from '../components/RecoveryRing';
import { colors, spacing } from '../config/theme';
import { calcularRecuperacion, cargaDeEntrenamiento, proyectarVo2Max } from '../utils/recovery';
import { addDays, formatDuracion, minutosAHoras, toKey, todayKey } from '../utils/dates';
import { entrenamientosEnRango, resumenKm } from '../utils/aggregates';

export default function Analitica() {
  const { state } = useApp();
  const hoy = todayKey();
  const { entrenamientos, salud, metricas, profile } = state;

  const suenoHoy = useMemo(
    () => [...salud].sort((a, b) => b.fecha.localeCompare(a.fecha))[0] ?? null,
    [salud],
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

  const ultimos7 = useMemo(() => {
    const arr: { etiqueta: string; valor: number; sueno: number }[] = [];
    const hoyD = new Date();
    for (let i = 6; i >= 0; i--) {
      const key = toKey(addDays(hoyD, -i));
      const diaEntrenamientos = entrenamientosEnRango(entrenamientos, key, key);
      const carga = diaEntrenamientos.reduce((a, e) => a + cargaDeEntrenamiento(e), 0);
      const suenoDia = salud.find((s) => s.fecha === key);
      arr.push({
        etiqueta: key.slice(8) + '/' + key.slice(5, 7),
        valor: carga,
        sueno: suenoDia ? suenoDia.sueno_total_minutos : 0,
      });
    }
    return arr;
  }, [entrenamientos, salud]);

  const vo2 = useMemo(
    () =>
      proyectarVo2Max(
        metricas
          .filter((m) => m.vo2_max !== null)
          .map((m) => ({ fecha: m.fecha, vo2_max: m.vo2_max as number })),
      ),
    [metricas],
  );
  const vo2Puntos = useMemo(
    () =>
      [...metricas]
        .filter((m) => m.vo2_max !== null)
        .sort((a, b) => a.fecha.localeCompare(b.fecha))
        .slice(-10)
        .map((m) => ({ etiqueta: m.fecha.slice(5), valor: m.vo2_max as number })),
    [metricas],
  );
  const km = useMemo(() => resumenKm(entrenamientos), [entrenamientos]);

  const insight = useMemo(() => {
    const diasConSueno = ultimos7.filter((d) => d.sueno > 0);
    if (diasConSueno.length === 0) return 'Registra sueño y entrenamientos unos días para ver patrones aquí.';
    const suenoBajo = diasConSueno.filter((d) => d.sueno < 360);
    const cargaAlta = ultimos7.filter((d) => d.valor > 200);
    if (suenoBajo.length >= 2 && cargaAlta.length >= 1)
      return `Ojo: ${suenoBajo.length} noches por debajo de 6h en la última semana, con días de carga alta. Prioriza dormir antes de tu próxima sesión intensa.`;
    if (suenoBajo.length >= 2)
      return `Duermes por debajo de 6h varias noches esta semana (${suenoBajo.length}). Aunque entrenes, la recuperación se resiente: apunta a 7-8h.`;
    const promSueno = diasConSueno.reduce((a, d) => a + d.sueno, 0) / diasConSueno.length;
    return `Tu sueño medio esta semana es ${minutosAHoras(promSueno)}. ${vo2.pendientePorSemana > 0.05 ? 'La tendencia de VO₂ max es positiva: mantén la constancia.' : vo2.pendientePorSemana < -0.05 ? 'El VO₂ max tiende a la baja: revisa descanso y volumen.' : 'Sin tendencia clara de VO₂ max todavía: hacen falta más semanas de datos.'}`;
  }, [ultimos7, vo2.pendientePorSemana]);

  const componentes = [
    { nombre: 'Duración del sueño', valor: rec.desglose.sueno_duracion, max: 40 },
    { nombre: 'Calidad (profundo + REM)', valor: rec.desglose.sueno_calidad, max: 25 },
    { nombre: 'FC en reposo', valor: rec.desglose.fc_reposo, max: 20 },
    { nombre: 'Carga reciente (72h)', valor: rec.desglose.carga_reciente, max: 15 },
  ];

  return (
    <ScrollView style={styles.fondo} contentContainerStyle={styles.contenido}>
      <Text style={styles.titulo}>Analítica predictiva</Text>
      <Text style={styles.subtitulo}>El mismo motor que alimenta Inicio y el widget. Aquí ves el porqué de cada número.</Text>

      <Card>
        <SectionTitle titulo="Índice de recuperación en detalle" subtitulo={`${rec.etiqueta} · Carga 72h: ${rec.carga_72h} (min × intensidad)`} />
        <View style={styles.row}>
          <RecoveryRing indice={rec.indice} tamano={104} />
          <View style={{ flex: 1, marginLeft: spacing.md }}>
            <Text style={styles.sugerencia}>{rec.sugerencia}</Text>
            {suenoHoy ? (
              <Text style={styles.aux}>
                Último sueño: {minutosAHoras(suenoHoy.sueno_total_minutos)} total · profundo {formatDuracion(suenoHoy.sueno_profundo_minutos)} · REM {formatDuracion(suenoHoy.sueno_rem_minutos)} · FC reposo {suenoHoy.fc_reposo ?? '—'}
              </Text>
            ) : (
              <Text style={styles.aux}>Sin sueño registrado: el índice penaliza duración/calidad a propósito.</Text>
            )}
          </View>
        </View>
        <View style={{ marginTop: spacing.md, gap: 12 }}>
          {componentes.map((c) => (
            <View key={c.nombre}>
              <View style={styles.compRow}>
                <Text style={styles.compNombre}>{c.nombre}</Text>
                <Text style={styles.compValor}>{c.valor}/{c.max}</Text>
              </View>
              <ProgressBar valor={c.valor} max={c.max} color={c.valor / c.max < 0.45 ? colors.advertencia : colors.acento} />
            </View>
          ))}
        </View>
      </Card>

      <Card>
        <SectionTitle titulo="Carga de entrenamiento · 7 días" subtitulo="Minutos × intensidad (1-5). Ayer pesa más en tu recuperación." />
        <MiniBarChart datos={ultimos7.map((d) => ({ etiqueta: d.etiqueta, valor: d.valor }))} color={colors.acentoCiclismo} />
        <View style={{ marginTop: spacing.sm }}>
          <MiniBarChart datos={ultimos7.map((d) => ({ etiqueta: d.etiqueta, valor: Math.round(d.sueno / 60 * 10) / 10 }))} color={colors.acentoAtletismo} />
          <Text style={styles.eje}>Segunda gráfica: horas de sueño por noche (misma semana).</Text>
        </View>
      </Card>

      <Card>
        <SectionTitle titulo="VO₂ max y proyección" subtitulo="Regresión lineal sobre tus métricas. Proyección orientativa a 4 semanas, no una promesa." />
        {vo2.actual !== null ? (
          <>
            <View style={styles.statsGrid}>
              <Stat etiqueta="Actual" valor={`${vo2.actual}`} />
              <Stat etiqueta="Proyección +28 días" valor={vo2.proyectado !== null ? `${vo2.proyectado}` : '—'} detalle={vo2.pendientePorSemana !== 0 ? `${vo2.pendientePorSemana > 0 ? '+' : ''}${vo2.pendientePorSemana.toFixed(2)} /sem` : 'Datos insuficientes'} />
            </View>
            {vo2Puntos.length > 0 ? <MiniBarChart datos={vo2Puntos} color={colors.acento} /> : null}
          </>
        ) : (
          <Text style={styles.aux}>Aún no hay VO₂ max. Cuando conectes Huawei (Fase 5) o cargues datos demo, aquí verás la tendencia. Puedes anotar uno manual en Ajustes → métrica de hoy.</Text>
        )}
      </Card>

      <Card>
        <SectionTitle titulo="Volumen acumulado" />
        <View style={styles.statsGrid}>
          <Stat etiqueta="Semana" valor={`${km.semana.toFixed(1)} km`} detalle={`Anterior ${km.semanaAnterior.toFixed(1)} km`} />
          <Stat etiqueta="Mes" valor={`${km.mes.toFixed(1)} km`} />
          <Stat etiqueta="Año" valor={`${km.anio.toFixed(1)} km`} detalle={`Meta semanal ${profile.metas_diarias.km_semanales} km`} />
        </View>
      </Card>

      <Card style={styles.insightCard}>
        <SectionTitle titulo="Lectura automática" />
        <Text style={styles.insightTxt}>{insight}</Text>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: colors.fondo },
  contenido: { padding: spacing.md, paddingBottom: spacing.xl },
  titulo: { color: colors.texto, fontSize: 26, fontWeight: '900', marginTop: spacing.sm },
  subtitulo: { color: colors.textoSecundario, fontSize: 13, marginBottom: spacing.md, marginTop: 2, lineHeight: 18 },
  row: { flexDirection: 'row', alignItems: 'center' },
  sugerencia: { color: colors.texto, fontSize: 14, lineHeight: 20, fontWeight: '600' },
  aux: { color: colors.textoSecundario, fontSize: 12, lineHeight: 18, marginTop: 8 },
  compRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  compNombre: { color: colors.texto, fontSize: 13, fontWeight: '600' },
  compValor: { color: colors.textoSecundario, fontSize: 13, fontWeight: '700' },
  eje: { color: colors.textoSecundario, fontSize: 11, marginTop: 6 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  insightCard: { borderColor: colors.acento },
  insightTxt: { color: colors.texto, fontSize: 14, lineHeight: 21 },
});
