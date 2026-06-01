import { DEMO_MODE } from '../constants/demoData';
import {
  mockCrearResponsiva, mockObtenerResponsivas, mockObtenerResponsiva,
  mockActualizarResponsiva, mockDarDeBaja, mockEliminar,
  mockSubirFoto, mockSubirFirma,
} from './mockStore';

// ---- Implementaciones reales (sólo cuando DEMO_MODE = false) ----
async function _realCrear(data) {
  const { collection, addDoc, serverTimestamp } = await import('firebase/firestore');
  const { db } = await import('./firebase');
  const ref = await addDoc(collection(db, 'responsivas'), { ...data, estado: 'activa', creadoEn: serverTimestamp(), actualizadoEn: serverTimestamp() });
  return ref.id;
}
async function _realObtenerLista(filtros) {
  const { collection, query, where, orderBy, getDocs } = await import('firebase/firestore');
  const { db } = await import('./firebase');
  const conds = [orderBy('creadoEn', 'desc')];
  if (filtros.estado) conds.unshift(where('estado', '==', filtros.estado));
  const snap = await getDocs(query(collection(db, 'responsivas'), ...conds));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}
async function _realObtenerUna(id) {
  const { doc, getDoc } = await import('firebase/firestore');
  const { db } = await import('./firebase');
  const snap = await getDoc(doc(db, 'responsivas', id));
  if (!snap.exists()) throw new Error('No encontrada');
  return { id: snap.id, ...snap.data() };
}
async function _realActualizar(id, data) {
  const { doc, updateDoc, serverTimestamp } = await import('firebase/firestore');
  const { db } = await import('./firebase');
  await updateDoc(doc(db, 'responsivas', id), { ...data, actualizadoEn: serverTimestamp() });
}
async function _realEliminar(id) {
  const { doc, deleteDoc } = await import('firebase/firestore');
  const { db } = await import('./firebase');
  await deleteDoc(doc(db, 'responsivas', id));
}
async function _realSubirFoto(id, uri) {
  const { ref, uploadString, getDownloadURL } = await import('firebase/storage');
  const { storage } = await import('./firebase');
  const storageRef = ref(storage, `responsivas/${id}/foto_equipo.jpg`);
  const b64 = uri.includes(',') ? uri.split(',')[1] : uri;
  await uploadString(storageRef, b64, 'base64', { contentType: 'image/jpeg' });
  return getDownloadURL(storageRef);
}
async function _realSubirFirma(id, base64) {
  const { ref, uploadString, getDownloadURL } = await import('firebase/storage');
  const { storage } = await import('./firebase');
  const storageRef = ref(storage, `responsivas/${id}/firma.png`);
  const b64 = base64.replace(/^data:image\/\w+;base64,/, '');
  await uploadString(storageRef, b64, 'base64', { contentType: 'image/png' });
  return getDownloadURL(storageRef);
}

// ---- API pública (selecciona demo o real automáticamente) ----
export const crearResponsiva       = (data)         => DEMO_MODE ? mockCrearResponsiva(data)     : _realCrear(data);
export const obtenerResponsivas    = (filtros = {})  => DEMO_MODE ? mockObtenerResponsivas(filtros): _realObtenerLista(filtros);
export const obtenerResponsiva     = (id)            => DEMO_MODE ? mockObtenerResponsiva(id)    : _realObtenerUna(id);
export const actualizarResponsiva  = (id, data)      => DEMO_MODE ? mockActualizarResponsiva(id, data) : _realActualizar(id, data);
export const eliminarResponsiva    = (id)            => DEMO_MODE ? mockEliminar(id)             : _realEliminar(id);
export const subirFotoEquipo       = (id, uri)       => DEMO_MODE ? mockSubirFoto(id, uri)       : _realSubirFoto(id, uri);
export const subirFirma            = (id, b64)       => DEMO_MODE ? mockSubirFirma(id, b64)      : _realSubirFirma(id, b64);

export async function darDeBajaResponsiva(id, motivo) {
  if (DEMO_MODE) return mockDarDeBaja(id, motivo);
  await _realActualizar(id, {
    estado: 'baja', motivoBaja: motivo,
    fechaBaja: (await import('firebase/firestore')).serverTimestamp(),
  });
}
