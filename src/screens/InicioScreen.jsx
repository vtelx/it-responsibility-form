import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, RefreshControl, Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { signOut } from 'firebase/auth';
import { auth } from '../services/firebase';
import { useResponsivas } from '../hooks/useResponsivas';
import TarjetaResponsiva from '../components/TarjetaResponsiva';
import { COLORS, SPACING, RADIUS } from '../constants/theme';

const FILTROS = [
  { key: '', label: 'Todas' },
  { key: 'activa', label: 'Activas' },
  { key: 'baja', label: 'Bajas' },
];

export default function InicioScreen({ navigation }) {
  const [filtroEstado, setFiltroEstado] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const { responsivas, loading, recargar } = useResponsivas(
    filtroEstado ? { estado: filtroEstado } : {}
  );

  const filtradas = responsivas.filter((r) => {
    if (!busqueda) return true;
    const q = busqueda.toLowerCase();
    return (
      r.empleadoNombre?.toLowerCase().includes(q) ||
      r.equipoSerie?.toLowerCase().includes(q) ||
      r.equipoMarca?.toLowerCase().includes(q) ||
      r.equipoInventario?.toLowerCase().includes(q) ||
      r.equipoQR?.toLowerCase().includes(q)
    );
  });

  const activas = responsivas.filter((r) => r.estado === 'activa').length;

  async function handleLogout() {
    Alert.alert('Cerrar sesión', '¿Deseas salir?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Salir', onPress: () => signOut(auth), style: 'destructive' },
    ]);
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Responsivas</Text>
          <Text style={styles.headerSub}>{activas} equipos activos</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
          <Ionicons name="log-out-outline" size={24} color="rgba(255,255,255,0.85)" />
        </TouchableOpacity>
      </View>

      {/* Buscador */}
      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={18} color={COLORS.placeholder} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por nombre, serie, inventario..."
          placeholderTextColor={COLORS.placeholder}
          value={busqueda}
          onChangeText={setBusqueda}
        />
        {busqueda ? (
          <TouchableOpacity onPress={() => setBusqueda('')}>
            <Ionicons name="close-circle" size={18} color={COLORS.placeholder} />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Filtros */}
      <View style={styles.filtrosRow}>
        {FILTROS.map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filtroChip, filtroEstado === f.key && styles.filtroChipActive]}
            onPress={() => setFiltroEstado(f.key)}
          >
            <Text style={[styles.filtroText, filtroEstado === f.key && styles.filtroTextActive]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Lista */}
      <FlatList
        data={filtradas}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TarjetaResponsiva
            responsiva={item}
            onPress={() => navigation.navigate('DetalleResponsiva', { id: item.id })}
          />
        )}
        contentContainerStyle={styles.lista}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={recargar} colors={[COLORS.primary]} />}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.empty}>
              <Ionicons name="document-text-outline" size={64} color={COLORS.border} />
              <Text style={styles.emptyText}>
                {busqueda ? 'Sin resultados para tu búsqueda' : 'No hay responsivas aún'}
              </Text>
              <Text style={styles.emptySubText}>
                Toca el botón + para crear la primera
              </Text>
            </View>
          ) : null
        }
      />

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('NuevaResponsiva')}
        activeOpacity={0.85}
      >
        <Ionicons name="add" size={30} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    backgroundColor: COLORS.primary,
    paddingTop: 56, paddingBottom: SPACING.lg,
    paddingHorizontal: SPACING.lg,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end',
  },
  headerTitle: { fontSize: 28, fontWeight: '800', color: '#fff' },
  headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  logoutBtn: { padding: SPACING.sm },
  searchContainer: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff',
    margin: SPACING.md,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    borderWidth: 1, borderColor: COLORS.border,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 3, elevation: 1,
  },
  searchIcon: { marginRight: SPACING.sm },
  searchInput: { flex: 1, height: 44, fontSize: 14, color: COLORS.text },
  filtrosRow: { flexDirection: 'row', gap: SPACING.sm, paddingHorizontal: SPACING.md, marginBottom: SPACING.sm },
  filtroChip: {
    paddingHorizontal: 16, paddingVertical: 7,
    borderRadius: RADIUS.full, borderWidth: 1.5, borderColor: COLORS.border,
    backgroundColor: '#fff',
  },
  filtroChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filtroText: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '500' },
  filtroTextActive: { color: '#fff', fontWeight: '700' },
  lista: { paddingHorizontal: SPACING.md, paddingBottom: 100 },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyText: { fontSize: 17, color: COLORS.textSecondary, marginTop: SPACING.md, fontWeight: '600' },
  emptySubText: { fontSize: 13, color: COLORS.placeholder, marginTop: 6 },
  fab: {
    position: 'absolute', right: SPACING.lg, bottom: SPACING.xl,
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: COLORS.primary,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4, shadowRadius: 8, elevation: 8,
  },
});
