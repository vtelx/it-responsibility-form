// In-memory store for demo mode — persiste durante la sesión
import { DEMO_RESPONSIVAS_INICIAL } from '../constants/demoData';

let responsivas = [...DEMO_RESPONSIVAS_INICIAL];

let _counter = 100;
const genId = () => `demo-${++_counter}`;

const delay = () => new Promise((r) => setTimeout(r, 350));

export async function mockCrearResponsiva(data) {
  await delay();
  const id = genId();
  responsivas.unshift({
    id,
    ...data,
    creadoEn: { seconds: Math.floor(Date.now() / 1000) },
    actualizadoEn: { seconds: Math.floor(Date.now() / 1000) },
  });
  return id;
}

export async function mockObtenerResponsivas(filtros = {}) {
  await delay();
  let result = [...responsivas];
  if (filtros.estado) result = result.filter((r) => r.estado === filtros.estado);
  return result;
}

export async function mockObtenerResponsiva(id) {
  await delay();
  const r = responsivas.find((x) => x.id === id);
  if (!r) throw new Error('Responsiva no encontrada');
  return { ...r };
}

export async function mockActualizarResponsiva(id, data) {
  await delay();
  responsivas = responsivas.map((r) =>
    r.id === id ? { ...r, ...data, actualizadoEn: { seconds: Math.floor(Date.now() / 1000) } } : r
  );
}

export async function mockDarDeBaja(id, motivo) {
  await mockActualizarResponsiva(id, {
    estado: 'baja',
    motivoBaja: motivo,
    fechaBaja: { seconds: Math.floor(Date.now() / 1000) },
  });
}

export async function mockEliminar(id) {
  await delay();
  responsivas = responsivas.filter((r) => r.id !== id);
}

// Fotos y firmas se guardan como URIs locales en demo
export async function mockSubirFoto(id, uri) {
  await delay();
  // Guardar la URL en el registro para que aparezca en el detalle
  responsivas = responsivas.map((r) => r.id === id ? { ...r, fotoURL: uri } : r);
  return uri;
}

export async function mockSubirFirma(id, base64) {
  await delay();
  responsivas = responsivas.map((r) => r.id === id ? { ...r, firmaURL: base64 } : r);
  return base64;
}
