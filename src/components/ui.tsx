import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type ViewStyle,
} from 'react-native';
import { colors, radius, spacing } from '../config/theme';

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionTitle({ titulo, subtitulo }: { titulo: string; subtitulo?: string }) {
  return (
    <View style={styles.sectionTitle}>
      <Text style={styles.sectionTitleText}>{titulo}</Text>
      {subtitulo ? <Text style={styles.sectionSubtitleText}>{subtitulo}</Text> : null}
    </View>
  );
}

export function PrimaryButton({
  titulo,
  onPress,
  disabled,
}: {
  titulo: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.primaryButton,
        disabled && styles.buttonDisabled,
        pressed && !disabled && { opacity: 0.8 },
      ]}
    >
      <Text style={styles.primaryButtonText}>{titulo}</Text>
    </Pressable>
  );
}

export function GhostButton({
  titulo,
  onPress,
}: {
  titulo: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.ghostButton, pressed && { opacity: 0.75 }]}>
      <Text style={styles.ghostButtonText}>{titulo}</Text>
    </Pressable>
  );
}

export function LabeledInput({
  etiqueta,
  valor,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  ayuda,
}: {
  etiqueta: string;
  valor: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  ayuda?: string;
}) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{etiqueta}</Text>
      <TextInput
        style={styles.input}
        value={valor}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textoSecundario}
        keyboardType={keyboardType}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="done"
      />
      {ayuda ? <Text style={styles.fieldAyuda}>{ayuda}</Text> : null}
    </View>
  );
}

export function ChipRow<T extends string>({
  opciones,
  seleccion,
  onToggle,
  multi = false,
}: {
  opciones: { valor: T; etiqueta: string }[];
  seleccion: T | T[];
  onToggle: (valor: T) => void;
  multi?: boolean;
}) {
  void multi;
  const activo = (v: T) => (Array.isArray(seleccion) ? seleccion.includes(v) : seleccion === v);
  return (
    <View style={styles.chipRow}>
      {opciones.map((op) => (
        <Pressable
          key={op.valor}
          onPress={() => onToggle(op.valor)}
          style={[styles.chip, activo(op.valor) && styles.chipActivo]}
        >
          <Text style={[styles.chipText, activo(op.valor) && styles.chipTextActivo]}>{op.etiqueta}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function ProgressBar({ valor, max, color = colors.acento }: { valor: number; max: number; color?: string }) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (valor / max) * 100)) : 0;
  return (
    <View style={styles.progressTrack}>
      <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: color }]} />
    </View>
  );
}

export function Stat({
  etiqueta,
  valor,
  detalle,
}: {
  etiqueta: string;
  valor: string;
  detalle?: string;
}) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statEtiqueta}>{etiqueta}</Text>
      <Text style={styles.statValor}>{valor}</Text>
      {detalle ? <Text style={styles.statDetalle}>{detalle}</Text> : null}
    </View>
  );
}

export function ToggleRow({
  titulo,
  descripcion,
  activo,
  onPress,
}: {
  titulo: string;
  descripcion?: string;
  activo: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.toggleRow}>
      <View style={{ flex: 1 }}>
        <Text style={styles.toggleTitulo}>{titulo}</Text>
        {descripcion ? <Text style={styles.toggleDesc}>{descripcion}</Text> : null}
      </View>
      <View style={[styles.toggleTrack, activo && styles.toggleTrackActivo]}>
        <View style={[styles.toggleThumb, activo && styles.toggleThumbActivo]} />
      </View>
    </Pressable>
  );
}

export function MiniBarChart({
  datos,
  color = colors.acento,
  unidad,
}: {
  datos: { etiqueta: string; valor: number }[];
  color?: string;
  unidad?: string;
}) {
  const max = Math.max(...datos.map((d) => d.valor), 1);
  return (
    <View style={styles.chartWrap}>
      <View style={styles.chartBars}>
        {datos.map((d, i) => (
          <View key={`${d.etiqueta}-${i}`} style={styles.chartCol}>
            <Text style={styles.chartValue}>{Math.round(d.valor)}{unidad ?? ''}</Text>
            <View style={[styles.chartBar, { height: Math.max(4, (d.valor / max) * 84), backgroundColor: color }]} />
            <Text style={styles.chartLabel} numberOfLines={1}>{d.etiqueta}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.tarjeta,
    borderColor: colors.tarjetaBorde,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  sectionTitle: { marginBottom: spacing.sm },
  sectionTitleText: { color: colors.texto, fontSize: 17, fontWeight: '700' },
  sectionSubtitleText: { color: colors.textoSecundario, fontSize: 13, marginTop: 2 },
  primaryButton: {
    backgroundColor: colors.acento,
    borderRadius: radius.md,
    paddingVertical: 13,
    paddingHorizontal: 18,
    alignItems: 'center',
  },
  primaryButtonText: { color: '#06281B', fontWeight: '800', fontSize: 15 },
  ghostButton: {
    borderColor: colors.tarjetaBorde,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingVertical: 11,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  ghostButtonText: { color: colors.texto, fontWeight: '600', fontSize: 14 },
  buttonDisabled: { opacity: 0.45 },
  fieldWrap: { marginBottom: spacing.sm },
  fieldLabel: { color: colors.textoSecundario, fontSize: 13, fontWeight: '600', marginBottom: 5 },
  fieldAyuda: { color: colors.textoSecundario, fontSize: 12, marginTop: 4 },
  input: {
    backgroundColor: colors.fondo,
    borderColor: colors.tarjetaBorde,
    borderWidth: 1,
    borderRadius: radius.sm,
    color: colors.texto,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 15,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderColor: colors.tarjetaBorde,
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 7,
    paddingHorizontal: 13,
    backgroundColor: colors.fondo,
  },
  chipActivo: { backgroundColor: colors.acento, borderColor: colors.acento },
  chipText: { color: colors.textoSecundario, fontWeight: '600', fontSize: 13 },
  chipTextActivo: { color: '#06281B' },
  progressTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: colors.track,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 999 },
  stat: { flex: 1, minWidth: '42%' },
  statEtiqueta: { color: colors.textoSecundario, fontSize: 12, fontWeight: '600', textTransform: 'uppercase' },
  statValor: { color: colors.texto, fontSize: 22, fontWeight: '800', marginTop: 3 },
  statDetalle: { color: colors.textoSecundario, fontSize: 12, marginTop: 2 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, gap: 12 },
  toggleTitulo: { color: colors.texto, fontSize: 15, fontWeight: '600' },
  toggleDesc: { color: colors.textoSecundario, fontSize: 12, marginTop: 2 },
  toggleTrack: {
    width: 48,
    height: 28,
    borderRadius: 999,
    backgroundColor: colors.track,
    padding: 3,
    justifyContent: 'center',
  },
  toggleTrackActivo: { backgroundColor: colors.acento },
  toggleThumb: { width: 22, height: 22, borderRadius: 999, backgroundColor: '#CBD5E1' },
  toggleThumbActivo: { alignSelf: 'flex-end', backgroundColor: '#052E22' },
  chartWrap: { marginTop: spacing.sm },
  chartBars: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 128 },
  chartCol: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  chartValue: { color: colors.textoSecundario, fontSize: 10, marginBottom: 3 },
  chartBar: { width: '70%', borderRadius: 6, minHeight: 4 },
  chartLabel: { color: colors.textoSecundario, fontSize: 10, marginTop: 5 },
});
