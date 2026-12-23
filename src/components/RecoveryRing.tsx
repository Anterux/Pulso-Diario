import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors } from '../config/theme';

export function colorRecuperacion(indice: number): string {
  if (indice >= 80) return colors.acento;
  if (indice >= 60) return '#A3E635';
  if (indice >= 40) return colors.advertencia;
  return colors.peligro;
}

export function RecoveryRing({ indice, tamano = 124 }: { indice: number; tamano?: number }) {
  const grosor = 10;
  const radio = (tamano - grosor) / 2;
  const circunferencia = 2 * Math.PI * radio;
  const progreso = Math.min(1, Math.max(0, indice / 100));
  const color = colorRecuperacion(indice);
  return (
    <View style={{ width: tamano, height: tamano, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={tamano} height={tamano}>
        <Circle
          cx={tamano / 2}
          cy={tamano / 2}
          r={radio}
          stroke={colors.track}
          strokeWidth={grosor}
          fill="none"
        />
        <Circle
          cx={tamano / 2}
          cy={tamano / 2}
          r={radio}
          stroke={color}
          strokeWidth={grosor}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${circunferencia * progreso} ${circunferencia}`}
          rotation={-90}
          origin={`${tamano / 2}, ${tamano / 2}`}
        />
      </Svg>
      <View style={styles.center}>
        <Text style={[styles.value, { color }]}>{indice}</Text>
        <Text style={styles.suffix}>/ 100</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { position: 'absolute', alignItems: 'center' },
  value: { fontSize: 32, fontWeight: '900' },
  suffix: { color: '#9AA7B8', fontSize: 11, fontWeight: '700' },
});
