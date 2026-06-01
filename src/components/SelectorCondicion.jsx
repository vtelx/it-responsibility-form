import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, SPACING, RADIUS } from '../constants/theme';

const OPCIONES = [
  { valor: 'Nuevo', color: '#2E7D32', bg: '#E8F5E9' },
  { valor: 'Bueno', color: '#1565C0', bg: '#E3F2FD' },
  { valor: 'Regular', color: '#F57F17', bg: '#FFF8E1' },
  { valor: 'Malo', color: '#C62828', bg: '#FFEBEE' },
];

export default function SelectorCondicion({ value, onChange, label = 'Condición del equipo' }) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label} <Text style={{ color: COLORS.error }}>*</Text></Text>
      <View style={styles.opciones}>
        {OPCIONES.map((op) => {
          const selected = value === op.valor;
          return (
            <TouchableOpacity
              key={op.valor}
              style={[styles.chip, { borderColor: op.color }, selected && { backgroundColor: op.bg }]}
              onPress={() => onChange(op.valor)}
              activeOpacity={0.75}
            >
              <Text style={[styles.chipText, { color: op.color }, selected && styles.chipTextSelected]}>
                {op.valor}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: SPACING.md },
  label: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 8, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  opciones: { flexDirection: 'row', gap: SPACING.sm, flexWrap: 'wrap' },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: RADIUS.full, borderWidth: 1.5, backgroundColor: '#fff' },
  chipText: { fontSize: 14, fontWeight: '500' },
  chipTextSelected: { fontWeight: '700' },
});
