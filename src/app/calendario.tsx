import React, { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useApp } from '../store/AppContext';
import { Card, ChipRow, LabeledInput, PrimaryButton, SectionTitle } from '../components/ui';
import { colors, radius, spacing } from '../config/theme';
import type { HabitoDia, TipoDiaPlanificado } from '../models/types';
import { formatDuracion, formatFechaLarga, startOfMonth, toKey, todayKey } from '../utils/dates';
import { createId, parseEnteroAcotado, parseFlotanteAcotado, sanearTexto } from '../utils/validation';
import { calcularRacha, sumaAhorroMes } from '../utils/aggregates';

const DIAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

export default function Calendario() {
  const { state, guardarHabito } = useApp();
  const hoy = todayKey();
  const [mesCursor, setMesCursor] = useState(() => startOfMonth(new Date()));
  const [seleccionado, setSeleccionado] = useState(hoy);
  const [tituloEvento, setTituloEvento] = useState('');
  const [error, setError] = useState('');

  const habitoSel = state.habitos.find((h) => h.fecha === seleccionado);
  const entrenamientosSel = state.entrenamientos.filter((e) => e.fecha_hora.slice(0, 10) === seleccionado);
  const racha = calcularRacha(state.habitos, hoy);
  const ahorroMes = sumaAhorroMes(state.habitos, mesCursor.getFullYear(), mesCursor.getMonth());

  const celdas = useMemo(() => {
    const primero = startOfMonth(mesCursor);
    const offset = (primero.getDay() + 6) % 7; // lun=0
    const diasEnMes = new Date(primero.getFullYear(), primero.getMonth() + 1, 0).getDate();
    const arr: (string | null)[] = [];
    for (let i = 0; i < offset; i++) arr.push(null);
    for (let d = 1; d <= diasEnMes; d++) arr.push(toKey(new Date(primero.getFullYear(), primero.getMonth(), d)));
    return arr;
  }, [mesCursor]);

  const tituloMes = mesCursor.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  const porFecha = useMemo(() => new Map(state.habitos.map((h) => [h.fecha, h])), [state.habitos]);
  const conEntrenamiento = useMemo(
    () => new Set(state.entrenamientos.map((e) => e.fecha_hora.slice(0, 10))),
    [state.entrenamientos],
  );

  function moverMes(n: number) {
    setMesCursor((m) => new Date(m.getFullYear(), m.getMonth() + n, 1));
  }

  function seleccionar(key: string) {
    setSeleccionado(key);
    setTituloEvento(porFecha.get(key)?.evento_calendario_titulo ?? '');
    setError('');
  }

  function guardarDia(tipo: TipoDiaPlanificado | null) {
    const base: HabitoDia = habitoSel ?? {
      id: createId(),
      usuario_id: state.profile.id,
      fecha: seleccionado,
      minutos_estudio: 0,
      ahorro_registrado: false,
      monto_ahorrado: null,
      actividades_completadas: [],
      evento_calendario_titulo: null,
      tipo_dia_planificado: null,
    };
    guardarHabito({
      ...base,
      evento_calendario_titulo: sanearTexto(tituloEvento, 120) || null,
      tipo_dia_planificado: tipo,
    });
    Alert.alert('Día guardado', `${formatFechaLarga(seleccionado)} actualizado en tu calendario privado.`);
  }

  return (
    <ScrollView style={styles.fondo} contentContainerStyle={styles.contenido}>
      <Text style={styles.titulo}>Mi plan</Text>
      <Text style={styles.subtitulo}>Calendario interno y privado: nunca lee ni toca el calendario de tu teléfono.</Text>

      <Card>
        <View style={styles.mesNav}>
          <Pressable onPress={() => moverMes(-1)} style={styles.navBoton}><Text style={styles.navTexto}>‹</Text></Pressable>
          <Text style={styles.mesTitulo}>{tituloMes}</Text>
          <Pressable onPress={() => moverMes(1)} style={styles.navBoton}><Text style={styles.navTexto}>›</Text></Pressable>
        </View>
        <View style={styles.diasRow}>
          {DIAS.map((d) => <Text key={d} style={styles.diaNombre}>{d}</Text>)}
        </View>
        <View style={styles.grid}>
          {celdas.map((key, i) => {
            if (!key) return <View key={`v-${i}`} style={styles.celda} />;
            const h = porFecha.get(key);
            const esHoy = key === hoy;
            const esSel = key === seleccionado;
            const tieneEntrenamiento = conEntrenamiento.has(key);
            return (
              <Pressable
                key={key}
                onPress={() => seleccionar(key)}
                style={[styles.celda, esSel && styles.celdaSel, esHoy && !esSel && styles.celdaHoy]}
              >
                <Text style={[styles.celdaDia, esSel && styles.celdaDiaSel]}>{Number(key.slice(8))}</Text>
                <View style={styles.puntos}>
                  {tieneEntrenamiento ? <View style={[styles.punto, { backgroundColor: colors.acento }]} /> : null}
                  {h?.ahorro_registrado ? <View style={[styles.punto, { backgroundColor: colors.acentoAtletismo }]} /> : null}
                  {h?.tipo_dia_planificado === 'descanso' ? <View style={[styles.punto, { backgroundColor: '#64748B' }]} /> : null}
                  {h?.tipo_dia_planificado === 'recuperacion_activa' ? <View style={[styles.punto, { backgroundColor: colors.acentoCiclismo }]} /> : null}
                </View>
              </Pressable>
            );
          })}
        </View>
        <Text style={styles.leyenda}>● Entrenamiento &nbsp; ● Ahorro &nbsp; ● Planificado (azul = rec. activa, gris = descanso)</Text>
        <Text style={styles.resumenMes}>
          {racha > 0 ? `🔥 Racha ${racha} días · ` : ''}Ahorrado este mes: {ahorroMes}
          {state.profile.metas_diarias.monto_ahorro_diario > 0 ? ` (meta ${state.profile.metas_diarias.monto_ahorro_diario}/día)` : ''}
        </Text>
      </Card>

      <Card>
        <SectionTitle titulo={formatFechaLarga(seleccionado)} subtitulo={seleccionado === hoy ? 'Hoy' : 'Día seleccionado'} />
        {entrenamientosSel.length > 0 ? (
          <Text style={styles.detalle}>
            Entrenamientos: {entrenamientosSel.map((e) => `${e.tipo_disciplina} ${e.duracion_minutos} min · ${e.distancia_km.toFixed(1)} km`).join(' | ')}
          </Text>
        ) : (
          <Text style={styles.detalle}>Sin entrenamientos registrados este día.</Text>
        )}
        <Text style={styles.detalle}>
          Estudio: {habitoSel ? formatDuracion(habitoSel.minutos_estudio) : '0 min'} · Ahorro: {habitoSel?.ahorro_registrado ? `${habitoSel.monto_ahorrado ?? 0} ✓` : '—'}
          {habitoSel?.actividades_completadas?.length ? ` · ${habitoSel.actividades_completadas.length} actividades ✓` : ''}
        </Text>

        <View style={{ height: 8 }} />
        <Text style={styles.label}>Tipo de día planificado</Text>
        <ChipRow
          opciones={[
            { valor: 'entrenamiento', etiqueta: 'Entrenamiento' },
            { valor: 'descanso', etiqueta: 'Descanso' },
            { valor: 'recuperacion_activa', etiqueta: 'Recuperación activa' },
          ]}
          seleccion={(habitoSel?.tipo_dia_planificado ?? '') as string}
          onToggle={(v) => guardarDia(v as TipoDiaPlanificado)}
        />
        <View style={{ height: 10 }} />
        <LabeledInput etiqueta="Evento / título del día (opcional)" valor={tituloEvento} onChangeText={setTituloEvento} placeholder="Ej.: Rodaje largo 90 min" />
        {error ? <Text style={styles.errorTxt}>{error}</Text> : null}
        <PrimaryButton titulo="Guardar título del evento" onPress={() => guardarDia(habitoSel?.tipo_dia_planificado ?? null)} />

        <View style={{ height: 14 }} />
        <Text style={styles.label}>Ajuste rápido de estudio / ahorro de este día</Text>
        <AjusteRapido
          key={seleccionado}
          inicialEstudio={habitoSel?.minutos_estudio ?? 0}
          inicialAhorro={habitoSel?.monto_ahorrado ?? null}
          onGuardar={(estudio, monto) => {
            const base: HabitoDia = habitoSel ?? {
              id: createId(),
              usuario_id: state.profile.id,
              fecha: seleccionado,
              minutos_estudio: 0,
              ahorro_registrado: false,
              monto_ahorrado: null,
              actividades_completadas: [],
              evento_calendario_titulo: null,
              tipo_dia_planificado: null,
            };
            guardarHabito({
              ...base,
              minutos_estudio: estudio,
              monto_ahorrado: monto,
              ahorro_registrado: monto !== null && monto > 0,
            });
          }}
        />
      </Card>

      <Pressable onPress={() => { setMesCursor(startOfMonth(new Date())); seleccionar(hoy); }} style={styles.volverHoy}>
        <Text style={styles.volverHoyTexto}>Volver a hoy</Text>
      </Pressable>
    </ScrollView>
  );
}

function AjusteRapido({
  inicialEstudio,
  inicialAhorro,
  onGuardar,
}: {
  inicialEstudio: number;
  inicialAhorro: number | null;
  onGuardar: (estudio: number, monto: number | null) => void;
}) {
  const [estudioTxt, setEstudioTxt] = useState(String(inicialEstudio));
  const [ahorroTxt, setAhorroTxt] = useState(inicialAhorro !== null ? String(inicialAhorro) : '');
  return (
    <View>
      <LabeledInput etiqueta="Minutos de estudio" valor={estudioTxt} onChangeText={setEstudioTxt} keyboardType="numeric" />
      <LabeledInput etiqueta="Monto ahorrado (vacío = 0)" valor={ahorroTxt} onChangeText={setAhorroTxt} keyboardType="decimal-pad" />
      <PrimaryButton
        titulo="Guardar estudio y ahorro"
        onPress={() => {
          const est = parseEnteroAcotado(estudioTxt, 0, 1440) ?? 0;
          const monto = ahorroTxt.trim() ? parseFlotanteAcotado(ahorroTxt, 0, 100000) : null;
          onGuardar(est, monto);
          Alert.alert('Guardado', 'Estudio y ahorro de este día actualizados.');
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: colors.fondo },
  contenido: { padding: spacing.md, paddingBottom: spacing.xl },
  titulo: { color: colors.texto, fontSize: 26, fontWeight: '900', marginTop: spacing.sm },
  subtitulo: { color: colors.textoSecundario, fontSize: 13, marginBottom: spacing.md, marginTop: 2, lineHeight: 18 },
  mesNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm },
  navBoton: { width: 38, height: 38, borderRadius: 999, borderColor: colors.tarjetaBorde, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  navTexto: { color: colors.texto, fontSize: 22, fontWeight: '700', lineHeight: 24 },
  mesTitulo: { color: colors.texto, fontSize: 17, fontWeight: '800', textTransform: 'capitalize' },
  diasRow: { flexDirection: 'row', marginBottom: 6 },
  diaNombre: { flex: 1, textAlign: 'center', color: colors.textoSecundario, fontSize: 12, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  celda: { width: '14.28%', aspectRatio: 0.92, alignItems: 'center', justifyContent: 'center', borderRadius: radius.sm },
  celdaHoy: { borderWidth: 1, borderColor: colors.acento },
  celdaSel: { backgroundColor: colors.acento },
  celdaDia: { color: colors.texto, fontWeight: '700', fontSize: 14 },
  celdaDiaSel: { color: '#06281B' },
  puntos: { flexDirection: 'row', gap: 3, marginTop: 3, height: 6 },
  punto: { width: 6, height: 6, borderRadius: 999 },
  leyenda: { color: colors.textoSecundario, fontSize: 11, marginTop: spacing.sm, lineHeight: 16 },
  resumenMes: { color: colors.texto, fontSize: 13, fontWeight: '600', marginTop: 6 },
  detalle: { color: colors.textoSecundario, fontSize: 13, lineHeight: 19, marginBottom: 6 },
  label: { color: colors.textoSecundario, fontSize: 13, fontWeight: '600', marginBottom: 6 },
  errorTxt: { color: colors.peligro, fontSize: 13, marginBottom: 8 },
  volverHoy: { alignItems: 'center', paddingVertical: 10 },
  volverHoyTexto: { color: colors.acento, fontWeight: '700', fontSize: 14 },
});
