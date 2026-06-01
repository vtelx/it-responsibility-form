import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { COLORS, SPACING, RADIUS } from '../constants/theme';

const TIPO_ICON = {
  Laptop: 'laptop-outline',
  Desktop: 'desktop-outline',
  Monitor: 'tv-outline',
  Celular: 'phone-portrait-outline',
  Tablet: 'tablet-portrait-outline',
  Impresora: 'print-outline',
  Otro: 'cube-outline',
};

const ESTADO_CONFIG = {
  activa: { color: COLORS.success, bg: '#E8F5E9', label: 'Activa' },
  baja: { color: COLORS.error, bg: '#FFEBEE', label: 'Baja' },
};

export default function TarjetaResponsiva({ responsiva, onPress }) {
  const estado = ESTADO_CONFIG[responsiva.estado] || ESTADO_CONFIG.activa;
  const fechaTs = responsiva.creadoEn?.seconds;
  const fecha = fechaTs
    ? format(new Date(fechaTs * 1000), 'dd MMM yyyy', { locale: es })
    : '—';

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.iconContainer}>
        <Ionicons name={TIPO_ICON[responsiva.equipoTipo] || 'cube-outline'} size={28} color={COLORS.primary} />
      </View>
      <View style={styles.info}>
        <Text style={styles.nombre} numberOfLines={1}>{responsiva.empleadoNombre}</Text>
        <Text style={styles.equipo} numberOfLines={1}>
          {responsiva.equipoTipo} · {responsiva.equipoMarca} {responsiva.equipoModelo}
        </Text>
        <Text style={styles.serie} numberOfLines={1}>S/N: {responsiva.equipoSerie || '—'}</Text>
        <Text style={styles.fecha}>{fecha}</Text>
      </View>
      <View style={styles.right}>
        <View style={[styles.estadoBadge, { backgroundColor: estado.bg }]}>
          <Text style={[styles.estadoText, { color: estado.color }]}>{estado.label}</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={COLORS.textSecondary} style={{ marginTop: 8 }} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: RADIUS.md,
    backgroundColor: '#E3F2FD',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  info: { flex: 1, gap: 2 },
  nombre: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  equipo: { fontSize: 13, color: COLORS.primary, fontWeight: '500' },
  serie: { fontSize: 12, color: COLORS.textSecondary },
  fecha: { fontSize: 11, color: COLORS.placeholder, marginTop: 2 },
  right: { alignItems: 'flex-end', marginLeft: SPACING.sm },
  estadoBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.full },
  estadoText: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
});
