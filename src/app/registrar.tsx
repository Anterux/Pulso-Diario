import React, { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useApp } from '../store/AppContext';
import { Card, ChipRow, LabeledInput, PrimaryButton, SectionTitle } from '../components/ui';
import { colors, radius, spacing } from '../config/theme';
import type { Disciplina, HabitoDia, TipoDiaPlanificado } from '../models/types';
import { todayKey } from '../utils/dates';
import { createId, estimarIntensidad, parseEnteroAcotado, parseFlotanteAcotado, sanearTexto } from '../utils/validation';

type Pestaña = 'entrenamiento' | 'sueno' | 'habitos';

export default function Registrar() {
  const { state, agregarEntrenamiento, guardarSueno, guardarHabito, eliminarEntrenamiento } = useApp();
  const [pestaña, setPestaña] = useState<Pestaña>('entrenamiento');
  const [error, setError] = useState<string>('');

  // Entrenamiento
  const [disciplina, setDisciplina] = useState<Disciplina>('ciclismo');
  const [duracion, setDuracion] = useState('');
  const [distancia, setDistancia] = useState('');
  const [intensidadTxt, setIntensidadTxt] = useState('3');
  const [fcProm, setFcProm] = useState('');
  const [fcMax, setFcMax] = useState('');
  const [ritmo, setRitmo] = useState('');
  const [cadencia, setCadencia] = useState('');
  const [notas, setNotas] = useState('');

  // Sueño
  const [suenoTotal, setSuenoTotal] = useState('');
  const [suenoProfundo, setSuenoProfundo] = useState('');
  const [suenoRem, setSuenoRem] = useState('');
  const [suenoLigero, setSuenoLigero] = useState('');
  const [fcReposo, setFcReposo] = useState('');

  // Hábitos hoy
  const hoy = todayKey();
  const habitoHoy = state.habitos.find((h) => h.fecha === hoy);
  const [estudioTxt, setEstudioTxt] = useState('');
  const [ahorroTxt, setAhorroTxt] = useState('');
  const [actividadesSel, setActividadesSel] = useState<string[]>(habitoHoy?.actividades_completadas ?? []);
  const [tipoDia, setTipoDia] = useState<TipoDiaPlanificado | ''>(habitoHoy?.tipo_dia_planificado ?? '');

  const recientes = useMemo(
    () => [...state.entrenamientos].sort((a, b) => b.fecha_hora.localeCompare(a.fecha_hora)).slice(0, 5),
    [state.entrenamientos],
  );

  function guardarEntrenamiento() {
    const dur = parseEnteroAcotado(duracion, 0, 1440);
    const dist = parseFlotanteAcotado(distancia, 0, 1000);
    if (dur === null || dur === 0) return setError('Escribe una duración válida en minutos (mayor que 0).');
    if (dist === null) return setError('Escribe una distancia válida en km (puede ser 0).');
    const fcP = fcProm ? parseEnteroAcotado(fcProm, 30, 230) : null;
    const fcM = fcMax ? parseEnteroAcotado(fcMax, 30, 240) : null;
    const intDeclarada = intensidadTxt ? parseEnteroAcotado(intensidadTxt, 1, 5) : null;
    agregarEntrenamiento({
      id: createId(),
      usuario_id: state.profile.id,
      tipo_disciplina: disciplina,
      fecha_hora: new Date().toISOString(),
      duracion_minutos: dur,
      distancia_km: dist,
      intensidad_carga: estimarIntensidad(fcP, intDeclarada),
      frecuencia_cardiaca_prom: fcP,
      frecuencia_cardiaca_max: fcM,
      ritmo_o_velocidad: ritmo ? parseFlotanteAcotado(ritmo, 0, 200) : null,
      cadencia_o_vatios: cadencia ? parseFlotanteAcotado(cadencia, 0, 500) : null,
      notas: sanearTexto(notas),
      origen_datos: 'manual',
    });
    setError('');
    setDuracion(''); setDistancia(''); setFcProm(''); setFcMax(''); setRitmo(''); setCadencia(''); setNotas('');
    Alert.alert('Entrenamiento guardado', 'Tu recuperación de mañana ya lo tendrá en cuenta.');
  }

  function guardarSuenoHoy() {
    const profundo = suenoProfundo ? parseEnteroAcotado(suenoProfundo, 0, 1440) ?? 0 : 0;
    const rem = suenoRem ? parseEnteroAcotado(suenoRem, 0, 1440) ?? 0 : 0;
    const ligero = suenoLigero ? parseEnteroAcotado(suenoLigero, 0, 1440) ?? 0 : 0;
    const sumaFases = profundo + rem + ligero;
    const totalDeclarado = suenoTotal ? parseEnteroAcotado(suenoTotal, 0, 1440) : null;
    const total = totalDeclarado ?? sumaFases;
    if (total === 0) return setError('Escribe al menos el total de sueño o el desglose por fases.');
    if (sumaFases > total + 30) return setError('Las fases suman más que el total. Revisa los minutos.');
    guardarSueno({
      id: createId(),
      usuario_id: state.profile.id,
      fecha: hoy,
      sueno_total_minutos: total,
      sueno_profundo_minutos: profundo,
      sueno_rem_minutos: rem,
      sueno_ligero_minutos: ligero,
      fc_reposo: fcReposo ? parseEnteroAcotado(fcReposo, 30, 120) : null,
      indice_recuperacion: null,
      sugerencia_generada: null,
    });
    setError('');
    Alert.alert('Sueño guardado', 'Tu índice de recuperación se actualizó en Inicio y Analítica.');
  }

  function guardarHabitosHoy() {
    const estudio = estudioTxt ? parseEnteroAcotado(estudioTxt, 0, 1440) ?? 0 : (habitoHoy?.minutos_estudio ?? 0);
    const monto = ahorroTxt ? parseFlotanteAcotado(ahorroTxt, 0, 100000) : (habitoHoy?.monto_ahorrado ?? null);
    const h: HabitoDia = {
      id: habitoHoy?.id ?? createId(),
      usuario_id: state.profile.id,
      fecha: hoy,
      minutos_estudio: estudio,
      ahorro_registrado: monto !== null && monto > 0,
      monto_ahorrado: monto,
      actividades_completadas: actividadesSel,
      evento_calendario_titulo: habitoHoy?.evento_calendario_titulo ?? null,
      tipo_dia_planificado: tipoDia || habitoHoy?.tipo_dia_planificado || null,
    };
    guardarHabito(h);
    setError('');
    Alert.alert('Hábitos guardados', 'Estudio, ahorro y checklist de hoy actualizados.');
  }

  return (
    <ScrollView style={styles.fondo} contentContainerStyle={styles.contenido}>
      <Text style={styles.titulo}>Registrar</Text>
      <Text style={styles.subtitulo}>Registro manual rápido y privado. Nada sale de tu teléfono.</Text>

      <View style={styles.pestanas}>
        {(['entrenamiento', 'sueno', 'habitos'] as Pestaña[]).map((p) => (
          <Pressable key={p} onPress={() => { setPestaña(p); setError(''); }} style={[styles.pestana, pestaña === p && styles.pestanaActiva]}>
            <Text style={[styles.pestanaTexto, pestaña === p && styles.pestanaTextoActivo]}>
              {p === 'entrenamiento' ? 'Entrenamiento' : p === 'sueno' ? 'Sueño' : 'Hábitos hoy'}
            </Text>
          </Pressable>
        ))}
      </View>

      {error ? (
        <View style={styles.errorBox}><Text style={styles.errorTexto}>{error}</Text></View>
      ) : null}

      {pestaña === 'entrenamiento' && (
        <Card>
          <SectionTitle titulo="Nuevo entrenamiento" subtitulo="Ciclismo o atletismo. La intensidad 1-5 se estima por FC si la dejas vacía." />
          <Text style={styles.label}>Disciplina</Text>
          <ChipRow
            opciones={[
              { valor: 'ciclismo', etiqueta: '🚴 Ciclismo' },
              { valor: 'atletismo', etiqueta: '🏃 Atletismo' },
              { valor: 'otro', etiqueta: 'Otro' },
            ]}
            seleccion={disciplina}
            onToggle={setDisciplina}
          />
          <View style={{ height: 12 }} />
          <LabeledInput etiqueta="Duración (minutos) *" valor={duracion} onChangeText={setDuracion} keyboardType="numeric" placeholder="60" />
          <LabeledInput etiqueta="Distancia (km) *" valor={distancia} onChangeText={setDistancia} keyboardType="decimal-pad" placeholder="25.5" />
          <LabeledInput etiqueta="Intensidad 1-5 (opcional)" valor={intensidadTxt} onChangeText={setIntensidadTxt} keyboardType="numeric" ayuda="1 suave · 3 moderado · 5 máximo. Vacío = se estima por tu FC media." />
          <View style={styles.fila}>
            <View style={{ flex: 1 }}><LabeledInput etiqueta="FC media (lpm)" valor={fcProm} onChangeText={setFcProm} keyboardType="numeric" placeholder="145" /></View>
            <View style={{ width: 10 }} />
            <View style={{ flex: 1 }}><LabeledInput etiqueta="FC máx (lpm)" valor={fcMax} onChangeText={setFcMax} keyboardType="numeric" placeholder="172" /></View>
          </View>
          <View style={styles.fila}>
            <View style={{ flex: 1 }}><LabeledInput etiqueta={disciplina === 'atletismo' ? 'Ritmo (min/km)' : 'Velocidad (km/h)'} valor={ritmo} onChangeText={setRitmo} keyboardType="decimal-pad" placeholder={disciplina === 'atletismo' ? '5.2' : '28'} /></View>
            <View style={{ width: 10 }} />
            <View style={{ flex: 1 }}><LabeledInput etiqueta={disciplina === 'ciclismo' ? 'Potencia (vatios)' : 'Cadencia (ppm)'} valor={cadencia} onChangeText={setCadencia} keyboardType="numeric" placeholder={disciplina === 'ciclismo' ? '180' : '180'} /></View>
          </View>
          <LabeledInput etiqueta="Notas (opcional)" valor={notas} onChangeText={setNotas} placeholder="Cómo te sentiste…" />
          <PrimaryButton titulo="Guardar entrenamiento" onPress={guardarEntrenamiento} />

          {recientes.length > 0 ? (
            <View style={{ marginTop: spacing.md }}>
              <SectionTitle titulo="Últimos registros" />
              {recientes.map((e) => (
                <View key={e.id} style={styles.recienteRow}>
                  <Text style={styles.recienteTxt}>{e.fecha_hora.slice(0, 10)} · {e.tipo_disciplina} · {e.duracion_minutos} min · {e.distancia_km.toFixed(1)} km</Text>
                  <Pressable onPress={() => eliminarEntrenamiento(e.id)}><Text style={styles.borrar}>Borrar</Text></Pressable>
                </View>
              ))}
            </View>
          ) : null}
        </Card>
      )}

      {pestaña === 'sueno' && (
        <Card>
          <SectionTitle titulo="Sueño de anoche" subtitulo="Si no llevas el reloj, escribe el total. Con desglose por fases la calidad se calcula mejor." />
          <LabeledInput etiqueta="Total dormido (minutos)" valor={suenoTotal} onChangeText={setSuenoTotal} keyboardType="numeric" placeholder="450" ayuda="Ej.: 7h 30m = 450 min. Si rellenas las fases, el total se calcula solo." />
          <View style={styles.fila}>
            <View style={{ flex: 1 }}><LabeledInput etiqueta="Profundo (min)" valor={suenoProfundo} onChangeText={setSuenoProfundo} keyboardType="numeric" placeholder="90" /></View>
            <View style={{ width: 10 }} />
            <View style={{ flex: 1 }}><LabeledInput etiqueta="REM (min)" valor={suenoRem} onChangeText={setSuenoRem} keyboardType="numeric" placeholder="95" /></View>
          </View>
          <View style={styles.fila}>
            <View style={{ flex: 1 }}><LabeledInput etiqueta="Ligero (min)" valor={suenoLigero} onChangeText={setSuenoLigero} keyboardType="numeric" placeholder="265" /></View>
            <View style={{ width: 10 }} />
            <View style={{ flex: 1 }}><LabeledInput etiqueta="FC en reposo (lpm)" valor={fcReposo} onChangeText={setFcReposo} keyboardType="numeric" placeholder="56" /></View>
          </View>
          <PrimaryButton titulo="Guardar sueño y recalcular" onPress={guardarSuenoHoy} />
        </Card>
      )}

      {pestaña === 'habitos' && (
        <Card>
          <SectionTitle titulo="Hábitos de hoy" subtitulo={`Estudio meta ${state.profile.metas_diarias.minutos_estudio} min · Ahorro meta ${state.profile.metas_diarias.monto_ahorro_diario}`} />
          <LabeledInput etiqueta="Minutos de estudio hoy" valor={estudioTxt} onChangeText={setEstudioTxt} keyboardType="numeric" placeholder={habitoHoy ? `${habitoHoy.minutos_estudio}` : '90'} />
          <LabeledInput etiqueta="Monto ahorrado hoy" valor={ahorroTxt} onChangeText={setAhorroTxt} keyboardType="decimal-pad" placeholder="10" ayuda="Deja vacío si hoy no ahorraste (se conserva lo ya guardado)." />
          <Text style={styles.label}>Tipo de día planificado</Text>
          <ChipRow
            opciones={[
              { valor: 'entrenamiento', etiqueta: 'Entrenamiento' },
              { valor: 'descanso', etiqueta: 'Descanso' },
              { valor: 'recuperacion_activa', etiqueta: 'Rec. activa' },
            ]}
            seleccion={(tipoDia || '') as string}
            onToggle={(v) => setTipoDia(v as TipoDiaPlanificado)}
          />
          <View style={{ height: 12 }} />
          <Text style={styles.label}>Actividades completadas</Text>
          {state.actividades_sugeridas.map((act) => {
            const sel = actividadesSel.includes(act);
            return (
              <Pressable
                key={act}
                onPress={() => setActividadesSel((prev) => (sel ? prev.filter((a) => a !== act) : [...prev, act]))}
                style={styles.checkRow}
              >
                <View style={[styles.checkBox, sel && styles.checkBoxActivo]}><Text style={styles.checkMark}>{sel ? '✓' : ''}</Text></View>
                <Text style={[styles.checkTxt, sel && styles.checkTxtActivo]}>{act}</Text>
              </Pressable>
            );
          })}
          <View style={{ height: 10 }} />
          <PrimaryButton titulo="Guardar hábitos de hoy" onPress={guardarHabitosHoy} />
        </Card>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: colors.fondo },
  contenido: { padding: spacing.md, paddingBottom: spacing.xl },
  titulo: { color: colors.texto, fontSize: 26, fontWeight: '900', marginTop: spacing.sm },
  subtitulo: { color: colors.textoSecundario, fontSize: 13, marginBottom: spacing.md, marginTop: 2 },
  pestanas: { flexDirection: 'row', gap: 8, marginBottom: spacing.md },
  pestana: { flex: 1, borderColor: colors.tarjetaBorde, borderWidth: 1, borderRadius: radius.md, paddingVertical: 10, alignItems: 'center', backgroundColor: colors.tarjeta },
  pestanaActiva: { backgroundColor: colors.acento, borderColor: colors.acento },
  pestanaTexto: { color: colors.textoSecundario, fontWeight: '700', fontSize: 13 },
  pestanaTextoActivo: { color: '#06281B' },
  errorBox: { backgroundColor: '#3B1113', borderColor: colors.peligro, borderWidth: 1, borderRadius: radius.md, padding: 12, marginBottom: spacing.md },
  errorTexto: { color: '#FCA5A5', fontSize: 13, lineHeight: 18 },
  label: { color: colors.textoSecundario, fontSize: 13, fontWeight: '600', marginBottom: 6 },
  fila: { flexDirection: 'row' },
  recienteRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderTopColor: colors.tarjetaBorde, borderTopWidth: 1 },
  recienteTxt: { color: colors.textoSecundario, fontSize: 13, flex: 1 },
  borrar: { color: colors.peligro, fontWeight: '700', fontSize: 13, paddingHorizontal: 8 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9 },
  checkBox: { width: 24, height: 24, borderRadius: 7, borderWidth: 1, borderColor: colors.tarjetaBorde, backgroundColor: colors.fondo, alignItems: 'center', justifyContent: 'center' },
  checkBoxActivo: { backgroundColor: colors.acento, borderColor: colors.acento },
  checkMark: { color: '#06281B', fontWeight: '900', fontSize: 14 },
  checkTxt: { color: colors.texto, fontSize: 14 },
  checkTxtActivo: { color: colors.textoSecundario, textDecorationLine: 'line-through' },
});
