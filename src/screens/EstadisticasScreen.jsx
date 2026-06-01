import React from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useResponsivas } from '../hooks/useResponsivas';
import { COLORS, SPACING, RADIUS } from '../constants/theme';

function Stat({ icon, label, value, color = COLORS.primary }) {
  return (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <Ionicons name={icon} size={26} color={color} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function BarraEquipo({ tipo, count, total }) {
  const pct = total > 0 ? (count / total) * 100 : 0;
  return (
    <View style={styles.barraRow}>
      <Text style={styles.barraTipo}>{tipo}</Text>
      <View style={styles.barraTrack}>
        <View style={[styles.barraFill, { width: `${pct}%` }]} />
      </View>
      <Text style={styles.barraCount}>{count}</Text>
    </View>
  );
}

export default function EstadisticasScreen() {
  const { responsivas, loading } = useResponsivas();

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color={COLORS.primary} /></View>;
  }

  const total = responsivas.length;
  const activas = responsivas.filter((r) => r.estado === 'activa').length;
  const bajas = responsivas.filter((r) => r.estado === 'baja').length;

  const porTipo = responsivas.reduce((acc, r) => {
    if (r.equipoTipo) acc[r.equipoTipo] = (acc[r.equipoTipo] || 0) + 1;
    return acc;
  }, {});
  const tiposOrdenados = Object.entries(porTipo).sort((a, b) => b[1] - a[1]);

  const porCondicion = responsivas.reduce((acc, r) => {
    if (r.equipoCondicion) acc[r.equipoCondicion] = (acc[r.equipoCondicion] || 0) + 1;
    return acc;
  }, {});

  const porDepartamento = responsivas.reduce((acc, r) => {
    if (r.empleadoDepartamento) acc[r.empleadoDepartamento] = (acc[r.empleadoDepartamento] || 0) + 1;
    return acc;
  }, {});
  const deptoOrdenados = Object.entries(porDepartamento).sort((a, b) => b[1] - a[1]).slice(0, 5);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Estadísticas</Text>
        <Text style={styles.headerSub}>{total} responsivas registradas</Text>
      </View>

      {/* Tarjetas resumen */}
      <View style={styles.statsGrid}>
        <Stat icon="document-text-outline" label="Total" value={total} color={COLORS.primary} />
        <Stat icon="checkmark-circle-outline" label="Activas" value={activas} color={COLORS.success} />
        <Stat icon="archive-outline" label="Bajas" value={bajas} color={COLORS.error} />
        <Stat icon="people-outline" label="Departamentos" value={Object.keys(porDepartamento).length} color={COLORS.secondary} />
      </View>

      {/* Por tipo de equipo */}
      {tiposOrdenados.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitulo}>Equipos por tipo</Text>
          {tiposOrdenados.map(([tipo, count]) => (
            <BarraEquipo key={tipo} tipo={tipo} count={count} total={total} />
          ))}
        </View>
      )}

      {/* Por condición */}
      {Object.keys(porCondicion).length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitulo}>Equipos por condición</Text>
          {Object.entries(porCondicion).map(([cond, count]) => (
            <View key={cond} style={styles.condicionRow}>
              <View style={[styles.condicionDot, { backgroundColor: colorCondicion(cond) }]} />
              <Text style={styles.condicionLabel}>{cond}</Text>
              <Text style={styles.condicionCount}>{count}</Text>
              <Text style={styles.condicionPct}>({Math.round((count / total) * 100)}%)</Text>
            </View>
          ))}
        </View>
      )}

      {/* Top departamentos */}
      {deptoOrdenados.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitulo}>Top departamentos</Text>
          {deptoOrdenados.map(([depto, count], i) => (
            <View key={depto} style={styles.deptoRow}>
              <Text style={styles.deptoRank}>{i + 1}</Text>
              <Text style={styles.deptoNombre}>{depto}</Text>
              <Text style={styles.deptoCount}>{count} equipo{count !== 1 ? 's' : ''}</Text>
            </View>
          ))}
        </View>
      )}

      {total === 0 && (
        <View style={styles.empty}>
          <Ionicons name="bar-chart-outline" size={64} color={COLORS.border} />
          <Text style={styles.emptyText}>Sin datos aún</Text>
          <Text style={styles.emptySub}>Crea responsivas para ver estadísticas aquí</Text>
        </View>
      )}
    </ScrollView>
  );
}

function colorCondicion(c) {
  return { Nuevo: '#2E7D32', Bueno: '#1565C0', Regular: '#F57F17', Malo: '#C62828' }[c] || COLORS.text;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { paddingBottom: 40 },
  header: { backgroundColor: COLORS.primary, paddingTop: 56, paddingBottom: SPACING.lg, paddingHorizontal: SPACING.lg },
  headerTitle: { fontSize: 28, fontWeight: '800', color: '#fff' },
  headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: SPACING.md, gap: SPACING.sm },
  statCard: {
    flex: 1, minWidth: '45%', backgroundColor: '#fff',
    borderRadius: RADIUS.lg, padding: SPACING.md,
    borderLeftWidth: 4, alignItems: 'flex-start',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.07, elevation: 1,
  },
  statValue: { fontSize: 28, fontWeight: '800', color: COLORS.text, marginTop: 8 },
  statLabel: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2, fontWeight: '500' },
  card: {
    backgroundColor: '#fff', marginHorizontal: SPACING.md,
    marginBottom: SPACING.md, borderRadius: RADIUS.lg,
    padding: SPACING.md,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, elevation: 1,
  },
  cardTitulo: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.md },
  barraRow: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.sm, gap: SPACING.sm },
  barraTipo: { width: 80, fontSize: 13, color: COLORS.textSecondary },
  barraTrack: { flex: 1, height: 10, backgroundColor: '#E0E0E0', borderRadius: RADIUS.full, overflow: 'hidden' },
  barraFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: RADIUS.full },
  barraCount: { width: 24, fontSize: 13, fontWeight: '700', color: COLORS.text, textAlign: 'right' },
  condicionRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, gap: SPACING.sm },
  condicionDot: { width: 10, height: 10, borderRadius: 5 },
  condicionLabel: { flex: 1, fontSize: 14, color: COLORS.text },
  condicionCount: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  condicionPct: { fontSize: 12, color: COLORS.textSecondary, width: 45 },
  deptoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, gap: SPACING.sm },
  deptoRank: { width: 24, height: 24, borderRadius: 12, backgroundColor: COLORS.primary, color: '#fff', fontSize: 12, fontWeight: '700', textAlign: 'center', lineHeight: 24 },
  deptoNombre: { flex: 1, fontSize: 14, color: COLORS.text },
  deptoCount: { fontSize: 13, color: COLORS.textSecondary },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyText: { fontSize: 18, fontWeight: '700', color: COLORS.textSecondary, marginTop: SPACING.md },
  emptySub: { fontSize: 13, color: COLORS.placeholder, marginTop: 6 },
});
