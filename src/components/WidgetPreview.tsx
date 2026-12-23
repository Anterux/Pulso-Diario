// Vista previa EN LA APP del widget de pantalla principal (Sección 2.E).
// Ojo: un widget REAL de Android/iOS requiere un build de desarrollo (no Expo
// Go) — ver README "Widget nativo". Esto reproduce el diseño compacto/detallado.

import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../config/theme';
import { colorRecuperacion } from './RecoveryRing';

export function WidgetPreview({
  indice,
  etiquetaRecuperacion,
  suenoTexto,
  vo2Texto,
  kmSemana,
  sugerencia,
}: {
  indice: number;
  etiquetaRecuperacion: string;
  suenoTexto: string;
  vo2Texto: string;
  kmSemana: number;
  sugerencia: string;
}) {
  const [detallado, setDetallado] = useState(false);
  return (
    <View>
      <View style={styles.widget}>
        <View style={styles.header}>
          <Text style={styles.brand}>Pulso Diario</Text>
          <Pressable onPress={() => setDetallado((v) => !v)}>
            <Text style={styles.toggle}>{detallado ? 'Compacto' : 'Detallado'}</Text>
          </Pressable>
        </View>
        <View style={styles.row}>
          <View style={styles.cell}>
            <Text style={styles.label}>Recuperación</Text>
            <Text style={[styles.big, { color: colorRecuperacion(indice) }]}>{indice}</Text>
            <Text style={styles.sub}>{etiquetaRecuperacion}</Text>
          </View>
          <View style={styles.cell}>
            <Text style={styles.label}>Sueño</Text>
            <Text style={styles.big}>{suenoTexto}</Text>
            <Text style={styles.sub}>esta noche</Text>
          </View>
          <View style={styles.cell}>
            <Text style={styles.label}>VO₂ max</Text>
            <Text style={styles.big}>{vo2Texto}</Text>
            <Text style={styles.sub}>{kmSemana.toFixed(1)} km/sem</Text>
          </View>
        </View>
        {detallado ? <Text style={styles.detalle}>{sugerencia}</Text> : null}
      </View>
      <Text style={styles.nota}>
        Esto es una vista previa dentro de la app. El widget real en tu pantalla de inicio requiere un build de
        desarrollo (Fase posterior, ver README).
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  widget: {
    backgroundColor: 'rgba(21,27,36,0.92)',
    borderColor: colors.tarjetaBorde,
    borderWidth: 1,
    borderRadius: radius.xl,
    padding: spacing.md,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  brand: { color: colors.texto, fontWeight: '800', fontSize: 13, letterSpacing: 0.4 },
  toggle: { color: colors.acento, fontWeight: '700', fontSize: 12 },
  row: { flexDirection: 'row', gap: spacing.sm },
  cell: { flex: 1 },
  label: { color: colors.textoSecundario, fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
  big: { color: colors.texto, fontSize: 24, fontWeight: '900', marginTop: 2 },
  sub: { color: colors.textoSecundario, fontSize: 11 },
  detalle: { color: colors.textoSecundario, fontSize: 12, marginTop: spacing.sm, lineHeight: 18 },
  nota: { color: colors.textoSecundario, fontSize: 11, marginTop: 6, lineHeight: 16 },
});
