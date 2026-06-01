import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Alert, TouchableOpacity,
  Image, Platform, KeyboardAvoidingView, Modal
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import SignatureScreen from 'react-native-signature-canvas';
import { v4 as uuidv4 } from 'uuid';
import Campo from '../components/Campo';
import Boton from '../components/Boton';
import SelectorCondicion from '../components/SelectorCondicion';
import { COLORS, SPACING, RADIUS } from '../constants/theme';
import { crearResponsiva, subirFotoEquipo, subirFirma } from '../services/responsivas';
import { generarYCompartirPDF } from '../utils/pdf';

const TIPOS_EQUIPO = ['Laptop', 'Desktop', 'Monitor', 'Celular', 'Tablet', 'Impresora', 'Otro'];

function generarFolio() {
  const now = new Date();
  const año = now.getFullYear().toString().slice(2);
  const mes = String(now.getMonth() + 1).padStart(2, '0');
  const rand = Math.floor(Math.random() * 9000) + 1000;
  return `TI-${año}${mes}-${rand}`;
}

export default function NuevaResponsivaScreen({ navigation }) {
  const [paso, setPaso] = useState(1);
  const [guardando, setGuardando] = useState(false);

  // Empleado
  const [empleadoNombre, setEmpleadoNombre] = useState('');
  const [empleadoNumero, setEmpleadoNumero] = useState('');
  const [empleadoDepartamento, setEmpleadoDepartamento] = useState('');
  const [empleadoPuesto, setEmpleadoPuesto] = useState('');
  const [empleadoEmail, setEmpleadoEmail] = useState('');
  const [empleadoExtension, setEmpleadoExtension] = useState('');
  const [entregadoPor, setEntregadoPor] = useState('');

  // Equipo
  const [equipoTipo, setEquipoTipo] = useState('Laptop');
  const [equipoMarca, setEquipoMarca] = useState('');
  const [equipoModelo, setEquipoModelo] = useState('');
  const [equipoSerie, setEquipoSerie] = useState('');
  const [equipoInventario, setEquipoInventario] = useState('');
  const [equipoQR, setEquipoQR] = useState('');
  const [equipoCondicion, setEquipoCondicion] = useState('Bueno');
  const [equipoAccesorios, setEquipoAccesorios] = useState('');
  const [observaciones, setObservaciones] = useState('');

  // Media
  const [fotoUri, setFotoUri] = useState(null);
  const [firma, setFirma] = useState(null);
  const [mostrarFirma, setMostrarFirma] = useState(false);
  const [mostrarQR, setMostrarQR] = useState(false);
  const [qrEscaneado, setQrEscaneado] = useState(false);

  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const signRef = useRef();

  // --- Paso 1: Empleado ---
  function validarPaso1() {
    if (!empleadoNombre.trim()) { Alert.alert('Campo requerido', 'Ingresa el nombre del empleado.'); return false; }
    if (!empleadoDepartamento.trim()) { Alert.alert('Campo requerido', 'Ingresa el departamento.'); return false; }
    return true;
  }

  // --- Paso 2: Equipo ---
  function validarPaso2() {
    if (!equipoMarca.trim()) { Alert.alert('Campo requerido', 'Ingresa la marca del equipo.'); return false; }
    if (!equipoSerie.trim() && !equipoInventario.trim()) {
      Alert.alert('Campo requerido', 'Ingresa al menos el número de serie o inventario.');
      return false;
    }
    if (!equipoCondicion) { Alert.alert('Campo requerido', 'Selecciona la condición del equipo.'); return false; }
    return true;
  }

  // --- QR Scanner ---
  async function abrirQR() {
    if (!cameraPermission?.granted) {
      const { granted } = await requestCameraPermission();
      if (!granted) { Alert.alert('Permiso requerido', 'Se necesita acceso a la cámara para escanear QR.'); return; }
    }
    setQrEscaneado(false);
    setMostrarQR(true);
  }

  function handleQRScanned({ data }) {
    if (!qrEscaneado) {
      setQrEscaneado(true);
      setEquipoQR(data);
      setMostrarQR(false);
    }
  }

  // --- Foto del equipo ---
  async function tomarFoto() {
    const { granted } = await ImagePicker.requestCameraPermissionsAsync();
    if (!granted) { Alert.alert('Permiso requerido', 'Se necesita acceso a la cámara.'); return; }
    const result = await ImagePicker.launchCameraAsync({
      quality: 0.7, allowsEditing: true, aspect: [4, 3],
    });
    if (!result.canceled) setFotoUri(result.assets[0].uri);
  }

  async function elegirFotoGaleria() {
    const result = await ImagePicker.launchImageLibraryAsync({
      quality: 0.7, allowsEditing: true, aspect: [4, 3],
    });
    if (!result.canceled) setFotoUri(result.assets[0].uri);
  }

  // --- Firma ---
  function handleFirmaOK(sig) {
    setFirma(sig);
    setMostrarFirma(false);
  }

  // --- Guardar ---
  async function guardar() {
    if (!firma) { Alert.alert('Firma requerida', 'El empleado debe firmar antes de guardar.'); return; }
    try {
      setGuardando(true);
      const folio = generarFolio();
      const docId = uuidv4().replace(/-/g, '').substring(0, 12).toUpperCase();

      const datosBase = {
        folio, empleadoNombre, empleadoNumero, empleadoDepartamento,
        empleadoPuesto, empleadoEmail, empleadoExtension, entregadoPor,
        equipoTipo, equipoMarca, equipoModelo, equipoSerie, equipoInventario,
        equipoQR, equipoCondicion, equipoAccesorios, observaciones,
      };

      const id = await crearResponsiva(datosBase);

      // Subir firma y foto en paralelo
      const uploads = [];
      if (fotoUri) uploads.push(subirFotoEquipo(id, fotoUri));
      if (firma) uploads.push(subirFirma(id, firma));
      const results = await Promise.all(uploads);
      const fotoURL = fotoUri ? results[0] : null;
      const firmaURL = firma ? results[fotoUri ? 1 : 0] : null;

      const responsiva = { id, folio, ...datosBase, fotoURL, firmaURL };

      Alert.alert('¡Responsiva creada!', `Folio: ${folio}`, [
        { text: 'Compartir PDF', onPress: () => generarYCompartirPDF(responsiva) },
        { text: 'Ir al inicio', onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      Alert.alert('Error', 'No se pudo guardar la responsiva: ' + e.message);
    } finally {
      setGuardando(false);
    }
  }

  // --- Render pasos ---
  const pasos = ['Empleado', 'Equipo', 'Foto', 'Firma'];

  return (
    <View style={styles.container}>
      {/* Barra de progreso */}
      <View style={styles.pasosBarra}>
        {pasos.map((p, i) => (
          <View key={p} style={styles.pasoItem}>
            <View style={[styles.pasoCirculo, paso > i + 1 && styles.pasoCompletado, paso === i + 1 && styles.pasoActivo]}>
              {paso > i + 1
                ? <Ionicons name="checkmark" size={14} color="#fff" />
                : <Text style={[styles.pasoNum, (paso === i + 1) && { color: '#fff' }]}>{i + 1}</Text>
              }
            </View>
            <Text style={[styles.pasoLabel, paso === i + 1 && styles.pasoLabelActivo]}>{p}</Text>
            {i < pasos.length - 1 && <View style={[styles.pasoLinea, paso > i + 1 && styles.pasoLineaActiva]} />}
          </View>
        ))}
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

          {/* PASO 1: Empleado */}
          {paso === 1 && (
            <View>
              <Text style={styles.seccionTitulo}>Datos del Empleado</Text>
              <Campo label="Nombre completo" value={empleadoNombre} onChangeText={setEmpleadoNombre} placeholder="Juan García López" required />
              <Campo label="Número de empleado" value={empleadoNumero} onChangeText={setEmpleadoNumero} placeholder="EMP-001" keyboardType="default" />
              <Campo label="Departamento" value={empleadoDepartamento} onChangeText={setEmpleadoDepartamento} placeholder="Contabilidad" required />
              <Campo label="Puesto" value={empleadoPuesto} onChangeText={setEmpleadoPuesto} placeholder="Analista Financiero" />
              <Campo label="Correo electrónico" value={empleadoEmail} onChangeText={setEmpleadoEmail} placeholder="juan@empresa.com" keyboardType="email-address" autoCapitalize="none" />
              <Campo label="Extensión telefónica" value={empleadoExtension} onChangeText={setEmpleadoExtension} placeholder="1234" keyboardType="number-pad" />
              <Campo label="Entregado por (TI)" value={entregadoPor} onChangeText={setEntregadoPor} placeholder="Tu nombre" />
            </View>
          )}

          {/* PASO 2: Equipo */}
          {paso === 2 && (
            <View>
              <Text style={styles.seccionTitulo}>Datos del Equipo</Text>

              <Text style={styles.fieldLabel}>Tipo de equipo <Text style={{ color: COLORS.error }}>*</Text></Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tiposRow}>
                {TIPOS_EQUIPO.map((t) => (
                  <TouchableOpacity
                    key={t}
                    style={[styles.tipoChip, equipoTipo === t && styles.tipoChipActivo]}
                    onPress={() => setEquipoTipo(t)}
                  >
                    <Text style={[styles.tipoChipText, equipoTipo === t && styles.tipoChipTextActivo]}>{t}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Campo label="Marca" value={equipoMarca} onChangeText={setEquipoMarca} placeholder="Dell, HP, Lenovo..." required />
              <Campo label="Modelo" value={equipoModelo} onChangeText={setEquipoModelo} placeholder="Latitude 5520" />
              <Campo label="Número de serie" value={equipoSerie} onChangeText={setEquipoSerie} placeholder="SN-XXXXXXXX" />
              <Campo label="Número de inventario" value={equipoInventario} onChangeText={setEquipoInventario} placeholder="INV-0001" />

              {/* QR Scanner */}
              <Text style={styles.fieldLabel}>Código QR / Asset Tag</Text>
              <View style={styles.qrRow}>
                <Campo
                  label=""
                  value={equipoQR}
                  onChangeText={setEquipoQR}
                  placeholder="Escanea o escribe manualmente"
                  style={{ flex: 1, marginBottom: 0 }}
                />
                <TouchableOpacity style={styles.qrBtn} onPress={abrirQR}>
                  <Ionicons name="qr-code-outline" size={26} color={COLORS.primary} />
                </TouchableOpacity>
              </View>

              <SelectorCondicion value={equipoCondicion} onChange={setEquipoCondicion} />
              <Campo label="Accesorios incluidos" value={equipoAccesorios} onChangeText={setEquipoAccesorios} placeholder="Cargador, mouse, bolsa..." multiline />
              <Campo label="Observaciones / daños previos" value={observaciones} onChangeText={setObservaciones} placeholder="Sin daños visibles" multiline />
            </View>
          )}

          {/* PASO 3: Foto */}
          {paso === 3 && (
            <View>
              <Text style={styles.seccionTitulo}>Fotografía del Equipo</Text>
              <Text style={styles.hint}>Toma una foto del equipo para documentar su estado físico actual.</Text>

              {fotoUri ? (
                <View style={styles.fotoContainer}>
                  <Image source={{ uri: fotoUri }} style={styles.foto} resizeMode="cover" />
                  <TouchableOpacity style={styles.fotoCambiar} onPress={() => setFotoUri(null)}>
                    <Ionicons name="close-circle" size={28} color={COLORS.error} />
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.fotoBtns}>
                  <TouchableOpacity style={styles.fotoOpcion} onPress={tomarFoto}>
                    <Ionicons name="camera-outline" size={40} color={COLORS.primary} />
                    <Text style={styles.fotoOpcionText}>Tomar foto</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.fotoOpcion} onPress={elegirFotoGaleria}>
                    <Ionicons name="images-outline" size={40} color={COLORS.primary} />
                    <Text style={styles.fotoOpcionText}>Elegir de galería</Text>
                  </TouchableOpacity>
                </View>
              )}
              <Text style={styles.hintSecundario}>La foto es opcional pero recomendada.</Text>
            </View>
          )}

          {/* PASO 4: Firma */}
          {paso === 4 && (
            <View>
              <Text style={styles.seccionTitulo}>Firma del Empleado</Text>
              <Text style={styles.hint}>
                El empleado debe firmar para confirmar que recibe el equipo listado en conformidad.
              </Text>

              {firma ? (
                <View style={styles.firmaPreview}>
                  <Image source={{ uri: firma }} style={styles.firmaImg} resizeMode="contain" />
                  <TouchableOpacity style={styles.firmaEditar} onPress={() => setMostrarFirma(true)}>
                    <Text style={styles.firmaEditarText}>Volver a firmar</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity style={styles.firmaArea} onPress={() => setMostrarFirma(true)}>
                  <Ionicons name="create-outline" size={48} color={COLORS.primary} />
                  <Text style={styles.firmaAreaText}>Tocar para firmar</Text>
                  <Text style={styles.firmaAreaHint}>El empleado firma aquí</Text>
                </TouchableOpacity>
              )}

              <View style={styles.resumen}>
                <Text style={styles.resumenTitulo}>Resumen</Text>
                <Text style={styles.resumenItem}>Empleado: <Text style={styles.resumenValor}>{empleadoNombre}</Text></Text>
                <Text style={styles.resumenItem}>Equipo: <Text style={styles.resumenValor}>{equipoTipo} {equipoMarca} {equipoModelo}</Text></Text>
                <Text style={styles.resumenItem}>Serie: <Text style={styles.resumenValor}>{equipoSerie || '—'}</Text></Text>
                <Text style={styles.resumenItem}>Condición: <Text style={styles.resumenValor}>{equipoCondicion}</Text></Text>
              </View>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Botones de navegación */}
      <View style={styles.navBtns}>
        {paso > 1 && (
          <Boton title="Atrás" onPress={() => setPaso(paso - 1)} variant="outline" style={{ flex: 1 }} />
        )}
        {paso < 4 ? (
          <Boton
            title="Siguiente"
            onPress={() => {
              if (paso === 1 && !validarPaso1()) return;
              if (paso === 2 && !validarPaso2()) return;
              setPaso(paso + 1);
            }}
            style={{ flex: 1 }}
          />
        ) : (
          <Boton
            title="Guardar responsiva"
            onPress={guardar}
            loading={guardando}
            style={{ flex: 1 }}
          />
        )}
      </View>

      {/* Modal QR */}
      <Modal visible={mostrarQR} animationType="slide" onRequestClose={() => setMostrarQR(false)}>
        <View style={styles.qrModal}>
          <Text style={styles.qrModalTitulo}>Escanear código QR / Barras</Text>
          <CameraView
            style={styles.qrCamera}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr', 'code128', 'code39', 'ean13', 'ean8'] }}
            onBarcodeScanned={handleQRScanned}
          />
          <Boton title="Cancelar" variant="outline" onPress={() => setMostrarQR(false)} style={styles.qrCancelar} />
        </View>
      </Modal>

      {/* Modal Firma */}
      <Modal visible={mostrarFirma} animationType="slide" onRequestClose={() => setMostrarFirma(false)}>
        <View style={styles.firmaModal}>
          <View style={styles.firmaModalHeader}>
            <Text style={styles.firmaModalTitulo}>Firma del empleado</Text>
            <TouchableOpacity onPress={() => setMostrarFirma(false)}>
              <Ionicons name="close" size={28} color={COLORS.text} />
            </TouchableOpacity>
          </View>
          <Text style={styles.firmaModalHint}>Firma con el dedo en el área de abajo</Text>
          <SignatureScreen
            ref={signRef}
            onOK={handleFirmaOK}
            onEmpty={() => Alert.alert('Firma vacía', 'Dibuja tu firma antes de confirmar.')}
            descriptionText=""
            clearText="Limpiar"
            confirmText="Confirmar firma"
            webStyle={`
              .m-signature-pad { box-shadow: none; border: 2px solid #E0E0E0; border-radius: 12px; }
              .m-signature-pad--body { border: none; }
              .m-signature-pad--footer { background: #F5F7FA; }
              .button.clear { background: transparent; color: #C62828; border: 1.5px solid #C62828; border-radius: 8px; }
              .button.save { background: #1565C0; color: #fff; border-radius: 8px; }
            `}
            style={{ flex: 1 }}
          />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  pasosBarra: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#fff', paddingTop: 52, paddingBottom: 16,
    paddingHorizontal: SPACING.lg,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, elevation: 1,
  },
  pasoItem: { flexDirection: 'row', alignItems: 'center' },
  pasoCirculo: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: '#E0E0E0', alignItems: 'center', justifyContent: 'center',
  },
  pasoActivo: { backgroundColor: COLORS.primary },
  pasoCompletado: { backgroundColor: COLORS.success },
  pasoNum: { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary },
  pasoLabel: { fontSize: 11, color: COLORS.textSecondary, marginHorizontal: 6 },
  pasoLabelActivo: { color: COLORS.primary, fontWeight: '700' },
  pasoLinea: { width: 20, height: 2, backgroundColor: COLORS.border, marginHorizontal: 2 },
  pasoLineaActiva: { backgroundColor: COLORS.success },
  scroll: { padding: SPACING.lg, paddingBottom: 120 },
  seccionTitulo: { fontSize: 20, fontWeight: '800', color: COLORS.text, marginBottom: SPACING.lg },
  fieldLabel: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 8, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  tiposRow: { marginBottom: SPACING.md },
  tipoChip: {
    paddingHorizontal: 16, paddingVertical: 9, borderRadius: RADIUS.full,
    borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: '#fff', marginRight: 8,
  },
  tipoChipActivo: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  tipoChipText: { fontSize: 14, color: COLORS.textSecondary, fontWeight: '500' },
  tipoChipTextActivo: { color: '#fff', fontWeight: '700' },
  qrRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.md },
  qrBtn: {
    width: 52, height: 52, borderRadius: RADIUS.md,
    backgroundColor: '#E3F2FD', alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: COLORS.border,
  },
  hint: { fontSize: 14, color: COLORS.textSecondary, marginBottom: SPACING.lg, lineHeight: 20 },
  hintSecundario: { fontSize: 12, color: COLORS.placeholder, textAlign: 'center', marginTop: SPACING.md },
  fotoBtns: { flexDirection: 'row', gap: SPACING.md },
  fotoOpcion: {
    flex: 1, height: 140, borderRadius: RADIUS.lg,
    borderWidth: 2, borderColor: COLORS.border, borderStyle: 'dashed',
    alignItems: 'center', justifyContent: 'center', gap: SPACING.sm, backgroundColor: '#fff',
  },
  fotoOpcionText: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
  fotoContainer: { position: 'relative' },
  foto: { width: '100%', height: 220, borderRadius: RADIUS.lg },
  fotoCambiar: { position: 'absolute', top: 8, right: 8 },
  firmaArea: {
    height: 180, borderRadius: RADIUS.lg,
    borderWidth: 2, borderColor: COLORS.primary, borderStyle: 'dashed',
    backgroundColor: '#E3F2FD', alignItems: 'center', justifyContent: 'center',
  },
  firmaAreaText: { fontSize: 18, fontWeight: '700', color: COLORS.primary, marginTop: SPACING.sm },
  firmaAreaHint: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4 },
  firmaPreview: { alignItems: 'center' },
  firmaImg: { width: '100%', height: 140, borderRadius: RADIUS.lg, backgroundColor: '#F5F5F5' },
  firmaEditar: { marginTop: SPACING.sm },
  firmaEditarText: { color: COLORS.primary, fontWeight: '600', fontSize: 14 },
  resumen: {
    backgroundColor: '#fff', borderRadius: RADIUS.lg, padding: SPACING.md,
    marginTop: SPACING.lg, borderWidth: 1, borderColor: COLORS.border,
  },
  resumenTitulo: { fontSize: 14, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.sm },
  resumenItem: { fontSize: 13, color: COLORS.textSecondary, marginBottom: 4 },
  resumenValor: { fontWeight: '600', color: COLORS.text },
  navBtns: {
    flexDirection: 'row', gap: SPACING.md, padding: SPACING.md,
    backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: COLORS.border,
  },
  // QR Modal
  qrModal: { flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 60, paddingHorizontal: SPACING.lg },
  qrModalTitulo: { color: '#fff', fontSize: 20, fontWeight: '700', textAlign: 'center' },
  qrCamera: { width: '100%', height: 350, borderRadius: RADIUS.lg, overflow: 'hidden' },
  qrCancelar: { width: '80%' },
  // Firma Modal
  firmaModal: { flex: 1, backgroundColor: '#fff' },
  firmaModalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: SPACING.lg, paddingTop: 52, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  firmaModalTitulo: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  firmaModalHint: { textAlign: 'center', color: COLORS.textSecondary, fontSize: 13, padding: SPACING.md },
});
