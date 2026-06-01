import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Alert, TouchableOpacity, Image, ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { obtenerResponsiva, darDeBajaResponsiva, eliminarResponsiva } from '../services/responsivas';
import { generarYCompartirPDF } from '../utils/pdf';
import Boton from '../components/Boton';
import { COLORS, SPACING, RADIUS } from '../constants/theme';

function FilaDato({ label, value }) {
  if (!value) return null;
  return (
    <View style={styles.fila}>
      <Text style={styles.filaLabel}>{label}</Text>
      <Text style={styles.filaValor}>{value}</Text>
    </View>
  );
}

function Seccion({ titulo, children }) {
  return (
    <View style={styles.seccion}>
      <Text style={styles.seccionTitulo}>{titulo}</Text>
      {children}
    </View>
  );
}

export default function DetalleResponsivaScreen({ route, navigation }) {
  const { id } = route.params;
  const [responsiva, setResponsiva] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exportando, setExportando] = useState(false);

  useEffect(() => {
    cargar();
  }, [id]);

  async function cargar() {
    try {
      setLoading(true);
      const data = await obtenerResponsiva(id);
      setResponsiva(data);
    } catch (e) {
      Alert.alert('Error', e.message);
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  }

  async function handleExportarPDF() {
    try {
      setExportando(true);
      await generarYCompartirPDF(responsiva);
    } catch (e) {
      Alert.alert('Error', 'No se pudo generar el PDF: ' + e.message);
    } finally {
      setExportando(false);
    }
  }

  function handleDarDeBaja() {
    Alert.prompt(
      'Dar de baja equipo',
      'Ingresa el motivo de la baja (devolución, pérdida, cambio, etc.):',
      async (motivo) => {
        if (!motivo?.trim()) return;
        try {
          await darDeBajaResponsiva(id, motivo.trim());
          Alert.alert('Baja registrada', 'El equipo fue dado de baja correctamente.');
          cargar();
        } catch (e) {
          Alert.alert('Error', e.message);
        }
      },
      'plain-text',
    );
  }

  function handleEliminar() {
    Alert.alert(
      'Eliminar responsiva',
      'Esta acción no se puede deshacer. ¿Seguro que deseas eliminar esta responsiva?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarResponsiva(id);
              navigation.goBack();
            } catch (e) {
              Alert.alert('Error', e.message);
            }
          },
        },
      ],
    );
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!responsiva) return null;

  const fecha = responsiva.creadoEn?.seconds
    ? format(new Date(responsiva.creadoEn.seconds * 1000), "dd 'de' MMMM 'de' yyyy", { locale: es })
    : '—';

  const esActiva = responsiva.estado === 'activa';

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Encabezado */}
        <View style={[styles.header, !esActiva && styles.headerBaja]}>
          <View style={styles.headerContent}>
            <View style={[styles.estadoBadge, { backgroundColor: esActiva ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.15)' }]}>
              <Text style={styles.estadoText}>{esActiva ? 'ACTIVA' : 'BAJA'}</Text>
            </View>
            <Text style={styles.folio}>Folio: {responsiva.folio}</Text>
            <Text style={styles.headerFecha}>{fecha}</Text>
          </View>
        </View>

        <Seccion titulo="Empleado">
          <FilaDato label="Nombre" value={responsiva.empleadoNombre} />
          <FilaDato label="No. empleado" value={responsiva.empleadoNumero} />
          <FilaDato label="Departamento" value={responsiva.empleadoDepartamento} />
          <FilaDato label="Puesto" value={responsiva.empleadoPuesto} />
          <FilaDato label="Correo" value={responsiva.empleadoEmail} />
          <FilaDato label="Extensión" value={responsiva.empleadoExtension} />
          <FilaDato label="Entregado por" value={responsiva.entregadoPor} />
        </Seccion>

        <Seccion titulo="Equipo">
          <FilaDato label="Tipo" value={responsiva.equipoTipo} />
          <FilaDato label="Marca" value={responsiva.equipoMarca} />
          <FilaDato label="Modelo" value={responsiva.equipoModelo} />
          <FilaDato label="Número de serie" value={responsiva.equipoSerie} />
          <FilaDato label="No. inventario" value={responsiva.equipoInventario} />
          <FilaDato label="Código QR" value={responsiva.equipoQR} />
          <View style={styles.fila}>
            <Text style={styles.filaLabel}>Condición</Text>
            <View style={[styles.condicionBadge, estiloCondicion(responsiva.equipoCondicion)]}>
              <Text style={[styles.condicionText, { color: colorCondicion(responsiva.equipoCondicion) }]}>
                {responsiva.equipoCondicion}
              </Text>
            </View>
          </View>
          <FilaDato label="Accesorios" value={responsiva.equipoAccesorios} />
          <FilaDato label="Observaciones" value={responsiva.observaciones} />
        </Seccion>

        {responsiva.estado === 'baja' && (
          <Seccion titulo="Información de baja">
            <FilaDato label="Motivo" value={responsiva.motivoBaja} />
          </Seccion>
        )}

        {/* Foto del equipo */}
        {responsiva.fotoURL && (
          <Seccion titulo="Fotografía del equipo">
            <Image source={{ uri: responsiva.fotoURL }} style={styles.foto} resizeMode="cover" />
          </Seccion>
        )}

        {/* Firma */}
        {responsiva.firmaURL && (
          <Seccion titulo="Firma del empleado">
            <Image source={{ uri: responsiva.firmaURL }} style={styles.firma} resizeMode="contain" />
            <Text style={styles.firmaNombre}>{responsiva.empleadoNombre}</Text>
          </Seccion>
        )}

        {/* Acciones */}
        <View style={styles.acciones}>
          <Boton
            title="Exportar PDF"
            onPress={handleExportarPDF}
            loading={exportando}
            icon={<Ionicons name="document-text-outline" size={18} color="#fff" />}
          />
          {esActiva && (
            <Boton
              title="Dar de baja"
              onPress={handleDarDeBaja}
              variant="outline"
              icon={<Ionicons name="archive-outline" size={18} color={COLORS.primary} />}
            />
          )}
          <Boton
            title="Eliminar"
            onPress={handleEliminar}
            variant="danger"
            icon={<Ionicons name="trash-outline" size={18} color="#fff" />}
          />
        </View>
      </ScrollView>
    </View>
  );
}

function colorCondicion(c) {
  return { Nuevo: '#2E7D32', Bueno: '#1565C0', Regular: '#F57F17', Malo: '#C62828' }[c] || COLORS.text;
}
function bgCondicion(c) {
  return { Nuevo: '#E8F5E9', Bueno: '#E3F2FD', Regular: '#FFF8E1', Malo: '#FFEBEE' }[c] || '#F5F5F5';
}
function estiloCondicion(c) {
  return { backgroundColor: bgCondicion(c) };
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { paddingBottom: 40 },
  header: {
    backgroundColor: COLORS.primary, paddingTop: 24,
    paddingBottom: SPACING.xl, paddingHorizontal: SPACING.lg,
  },
  headerBaja: { backgroundColor: COLORS.textSecondary },
  headerContent: { gap: 8 },
  estadoBadge: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 4, borderRadius: RADIUS.full },
  estadoText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  folio: { fontSize: 22, fontWeight: '800', color: '#fff' },
  headerFecha: { fontSize: 13, color: 'rgba(255,255,255,0.75)' },
  seccion: {
    backgroundColor: '#fff', marginHorizontal: SPACING.md,
    marginTop: SPACING.md, borderRadius: RADIUS.lg,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06, shadowRadius: 3, elevation: 1,
    overflow: 'hidden',
  },
  seccionTitulo: {
    fontSize: 13, fontWeight: '700', color: COLORS.primary,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    backgroundColor: '#E3F2FD', textTransform: 'uppercase', letterSpacing: 0.5,
  },
  fila: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: SPACING.md, paddingVertical: 11,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  filaLabel: { fontSize: 13, color: COLORS.textSecondary, flex: 1 },
  filaValor: { fontSize: 13, fontWeight: '600', color: COLORS.text, flex: 1.5, textAlign: 'right' },
  condicionBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: RADIUS.full },
  condicionText: { fontSize: 13, fontWeight: '700' },
  foto: { width: '100%', height: 200, margin: 0 },
  firma: { width: '100%', height: 120, backgroundColor: '#FAFAFA' },
  firmaNombre: { textAlign: 'center', fontWeight: '600', fontSize: 14, color: COLORS.text, padding: SPACING.sm },
  acciones: { padding: SPACING.lg, gap: SPACING.sm },
});
