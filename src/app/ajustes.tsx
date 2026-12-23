import React, { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useApp } from '../store/AppContext';
import { Card, ChipRow, GhostButton, LabeledInput, PrimaryButton, SectionTitle, ToggleRow } from '../components/ui';
import { colors, spacing } from '../config/theme';
import { env, tieneBackendRemoto, tieneHuaweiConfigurado } from '../config/env';
import { huawei } from '../services/huawei';
import type { Disciplina } from '../models/types';
import { parseEnteroAcotado, parseFlotanteAcotado, sanearTexto } from '../utils/validation';

export default function Ajustes() {
  const { state, guardarPerfil, cargarDatosDemo, borrarTodo, upsertMetricaHoy, guardarActividadesSugeridas } = useApp();
  const p = state.profile;
  const [nombre, setNombre] = useState(p.nombre);
  const [disciplinas, setDisciplinas] = useState<Disciplina[]>(p.disciplinas_principales);
  const [estudioHoras, setEstudioHoras] = useState(String(Math.round(p.metas_diarias.minutos_estudio / 60 * 10) / 10));
  const [ahorroMeta, setAhorroMeta] = useState(String(p.metas_diarias.monto_ahorro_diario));
  const [kmMeta, setKmMeta] = useState(String(p.metas_diarias.km_semanales));
  const [notif, setNotif] = useState(p.preferencias_notificaciones);
  const [vo2Txt, setVo2Txt] = useState('');
  const [pasosTxt, setPasosTxt] = useState('');
  const [huaweiMsg, setHuaweiMsg] = useState<string>('');
  const [mostrarJson, setMostrarJson] = useState(false);
  const [nuevaActividad, setNuevaActividad] = useState('');

  useEffect(() => {
    huawei.estado().then((r) => setHuaweiMsg(r.mensaje)).catch(() => undefined);
  }, []);

  function toggleDisciplina(d: Disciplina) {
    setDisciplinas((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));
  }

  function guardarPerfilTodo() {
    const estudioMin = Math.round((parseFlotanteAcotado(estudioHoras, 0, 24) ?? 2) * 60);
    guardarPerfil({
      ...p,
      nombre: sanearTexto(nombre, 80),
      disciplinas_principales: disciplinas.length > 0 ? disciplinas : ['ciclismo', 'atletismo'],
      metas_diarias: {
        minutos_estudio: estudioMin,
        monto_ahorro_diario: parseFlotanteAcotado(ahorroMeta, 0, 100000) ?? 0,
        km_semanales: parseFlotanteAcotado(kmMeta, 0, 1000) ?? 40,
      },
      preferencias_notificaciones: notif,
    });
    Alert.alert('Perfil guardado', 'Tus metas y preferencias se aplicarán en Inicio, Analítica y el widget.');
  }

  const jsonExport = JSON.stringify(state, null, 2);

  return (
    <ScrollView style={styles.fondo} contentContainerStyle={styles.contenido}>
      <Text style={styles.titulo}>Ajustes</Text>
      <Text style={styles.subtitulo}>Perfil, metas, notificaciones y datos. Todo local por ahora.</Text>

      <Card>
        <SectionTitle titulo="Perfil y metas (Onboarding)" subtitulo="Etapa 1 del flujo: configúralo una vez." />
        <LabeledInput etiqueta="Tu nombre" valor={nombre} onChangeText={setNombre} placeholder="Ej.: Alex" />
        <Text style={styles.label}>Disciplinas principales</Text>
        <ChipRow
          opciones={[
            { valor: 'ciclismo', etiqueta: '🚴 Ciclismo' },
            { valor: 'atletismo', etiqueta: '🏃 Atletismo' },
            { valor: 'otro', etiqueta: 'Otro' },
          ]}
          seleccion={disciplinas}
          onToggle={toggleDisciplina}
          multi
        />
        <View style={{ height: 12 }} />
        <LabeledInput etiqueta="Meta de estudio (horas/día)" valor={estudioHoras} onChangeText={setEstudioHoras} keyboardType="decimal-pad" placeholder="2" />
        <LabeledInput etiqueta="Meta de ahorro diario" valor={ahorroMeta} onChangeText={setAhorroMeta} keyboardType="decimal-pad" placeholder="10" />
        <LabeledInput etiqueta="Meta de km por semana" valor={kmMeta} onChangeText={setKmMeta} keyboardType="decimal-pad" placeholder="40" />
        <PrimaryButton titulo="Guardar perfil y metas" onPress={guardarPerfilTodo} />
      </Card>

      <Card>
        <SectionTitle titulo="Notificaciones" subtitulo="Las alertas reales (matutina / nocturna) requieren un build de desarrollo: en Expo Go quedan como preferencias guardadas." />
        <ToggleRow titulo="Alerta matutina" descripcion="Recuperación + sugerencia del día al despertar" activo={notif.alerta_matutina} onPress={() => setNotif({ ...notif, alerta_matutina: !notif.alerta_matutina })} />
        <LabeledInput etiqueta="Hora alerta matutina (HH:mm)" valor={notif.hora_alerta_matutina} onChangeText={(t) => setNotif({ ...notif, hora_alerta_matutina: t })} placeholder="07:00" />
        <ToggleRow titulo="Alertas reactivas" descripcion="Avisos si tu recuperación es muy baja antes de entrenar" activo={notif.alertas_reactivas} onPress={() => setNotif({ ...notif, alertas_reactivas: !notif.alertas_reactivas })} />
        <ToggleRow titulo="Alerta de cierre nocturno" descripcion="Invitación a registrar notas, estudio y ahorro" activo={notif.alerta_cierre_nocturno} onPress={() => setNotif({ ...notif, alerta_cierre_nocturno: !notif.alerta_cierre_nocturno })} />
        <GhostButton titulo="Guardar preferencias" onPress={guardarPerfilTodo} />
      </Card>

      <Card>
        <SectionTitle titulo="Huawei Watch GT (Health Kit)" subtitulo="Integración real en Fase 5 — no incluida en la v1." />
        <Text style={styles.cuerpo}>{huaweiMsg || 'Comprobando estado…'}</Text>
        <Text style={styles.cuerpoDim}>
          {tieneHuaweiConfigurado
            ? `App ID detectado en .env (${env.huaweiAppId}). Aun así falta el backend OAuth: el secreto nunca va en la app.`
            : 'Sin EXPO_PUBLIC_HUAWEI_APP_ID en tu .env. Cuando tengas cuenta de desarrollador de Huawei, lo conectamos con backend proxy (ver README).'}
        </Text>
        <GhostButton titulo="Intentar sincronizar" onPress={() => huawei.sincronizar().then((r) => setHuaweiMsg(r.mensaje))} />
      </Card>

      <Card>
        <SectionTitle titulo="Base de datos" subtitulo="Capa abstraída: local hoy, Supabase/Firebase mañana sin tocar pantallas." />
        <Text style={styles.cuerpo}>
          {tieneBackendRemoto ? 'Backend remoto configurado en .env (aún no conectado en v1).' : 'Modo local activo: tus datos viven solo en este teléfono (AsyncStorage).'}
        </Text>
        <Text style={styles.cuerpoDim}>
          Para conectar tu Supabase: crea el proyecto, aplica las tablas de la spec (Sección 4) con RLS, y pon EXPO_PUBLIC_SUPABASE_URL + EXPO_PUBLIC_SUPABASE_ANON_KEY en tu .env. Nunca subas el .env a GitHub.
        </Text>
      </Card>

      <Card>
        <SectionTitle titulo="Métrica de hoy (manual)" subtitulo="VO₂ max / pasos hasta que llegue Huawei. Alimenta Analítica." />
        <LabeledInput etiqueta="VO₂ max de hoy" valor={vo2Txt} onChangeText={setVo2Txt} keyboardType="decimal-pad" placeholder="48.5" />
        <LabeledInput etiqueta="Pasos de hoy" valor={pasosTxt} onChangeText={setPasosTxt} keyboardType="numeric" placeholder="9500" />
        <PrimaryButton
          titulo="Guardar métrica de hoy"
          onPress={() => {
            upsertMetricaHoy({
              vo2_max: vo2Txt ? parseFlotanteAcotado(vo2Txt, 10, 90) : undefined,
              pasos_totales: pasosTxt ? parseEnteroAcotado(pasosTxt, 0, 200000) : undefined,
            });
            Alert.alert('Métrica guardada', 'Revisa la proyección en Analítica.');
          }}
        />
      </Card>

      <Card>
        <SectionTitle titulo="Actividades de la checklist" subtitulo="Serán las casillas en Registrar → Hábitos." />
        {state.actividades_sugeridas.map((a) => (
          <View key={a} style={styles.actividadRow}>
            <Text style={styles.cuerpo}>{a}</Text>
            <Pressable onPress={() => guardarActividadesSugeridas(state.actividades_sugeridas.filter((x) => x !== a))}>
              <Text style={styles.quitar}>Quitar</Text>
            </Pressable>
          </View>
        ))}
        <LabeledInput etiqueta="Nueva actividad" valor={nuevaActividad} onChangeText={setNuevaActividad} placeholder="Ej.: Meditar 5 minutos" />
        <GhostButton
          titulo="Añadir actividad"
          onPress={() => {
            const t = sanearTexto(nuevaActividad, 80);
            if (t) guardarActividadesSugeridas([...state.actividades_sugeridas, t]);
            setNuevaActividad('');
          }}
        />
      </Card>

      <Card>
        <SectionTitle titulo="Datos demo y exportación" />
        <Text style={styles.cuerpoDim}>
          Los datos demo generan 21 días de entrenamientos, sueño, VO₂ max y hábitos para probar todo sin reloj.
        </Text>
        <PrimaryButton titulo="Cargar datos demo (21 días)" onPress={() => { cargarDatosDemo(); Alert.alert('Datos demo cargados', 'Revisa Inicio, Analítica y Plan.'); }} />
        <View style={{ height: 10 }} />
        <GhostButton titulo={mostrarJson ? 'Ocultar exportación JSON' : 'Ver exportación JSON (copia manual)'} onPress={() => setMostrarJson((v) => !v)} />
        {mostrarJson ? (
          <ScrollView style={styles.jsonBox} nestedScrollEnabled>
            <Text style={styles.jsonTxt} selectable>{jsonExport}</Text>
          </ScrollView>
        ) : null}
      </Card>

      <Card style={styles.peligroCard}>
        <SectionTitle titulo="Zona de peligro" />
        <Text style={styles.cuerpoDim}>Borra perfil, entrenamientos, sueño, métricas y hábitos de este dispositivo.</Text>
        <Pressable
          style={styles.borrarBtn}
          onPress={() =>
            Alert.alert('¿Borrar todo?', 'Se eliminarán todos los datos locales y no hay vuelta atrás.', [
              { text: 'Cancelar', style: 'cancel' },
              { text: 'Borrar todo', style: 'destructive', onPress: borrarTodo },
            ])
          }
        >
          <Text style={styles.borrarTxt}>Borrar todos mis datos</Text>
        </Pressable>
      </Card>

      <Text style={styles.pie}>
        Pulso Diario v1.0 · Open source-ready · Privacidad por diseño: cero telemetría, cero rastreadores, cero acceso a tu calendario/contactos.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: colors.fondo },
  contenido: { padding: spacing.md, paddingBottom: spacing.xl },
  titulo: { color: colors.texto, fontSize: 26, fontWeight: '900', marginTop: spacing.sm },
  subtitulo: { color: colors.textoSecundario, fontSize: 13, marginBottom: spacing.md, marginTop: 2, lineHeight: 18 },
  label: { color: colors.textoSecundario, fontSize: 13, fontWeight: '600', marginBottom: 6 },
  cuerpo: { color: colors.texto, fontSize: 14, lineHeight: 20, marginBottom: 8 },
  cuerpoDim: { color: colors.textoSecundario, fontSize: 13, lineHeight: 19, marginBottom: 10 },
  actividadRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6 },
  quitar: { color: colors.peligro, fontWeight: '700', fontSize: 13 },
  jsonBox: { maxHeight: 260, marginTop: 10, backgroundColor: colors.fondo, borderRadius: 10, borderColor: colors.tarjetaBorde, borderWidth: 1, padding: 10 },
  jsonTxt: { color: colors.textoSecundario, fontSize: 10 },
  peligroCard: { borderColor: colors.peligro },
  borrarBtn: { backgroundColor: '#3B1113', borderColor: colors.peligro, borderWidth: 1, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  borrarTxt: { color: '#FCA5A5', fontWeight: '800', fontSize: 14 },
  pie: { color: colors.textoSecundario, fontSize: 11, textAlign: 'center', lineHeight: 16, paddingHorizontal: 12 },
});
