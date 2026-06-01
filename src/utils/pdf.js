import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export function generarHTMLResponsiva(responsiva) {
  const fecha = responsiva.creadoEn?.seconds
    ? format(new Date(responsiva.creadoEn.seconds * 1000), "dd 'de' MMMM 'de' yyyy", { locale: es })
    : format(new Date(), "dd 'de' MMMM 'de' yyyy", { locale: es });

  const fotoHTML = responsiva.fotoURL
    ? `<img src="${responsiva.fotoURL}" class="foto-equipo" alt="Foto del equipo"/>`
    : '<div class="sin-foto">Sin fotografía</div>';

  const firmaHTML = responsiva.firmaURL
    ? `<img src="${responsiva.firmaURL}" class="firma-img" alt="Firma"/>`
    : '<div class="sin-firma">Sin firma</div>';

  return `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Responsiva de Equipo</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: Arial, sans-serif; color: #212121; background: #fff; padding: 24px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #1565C0; padding-bottom: 16px; margin-bottom: 24px; }
    .header-title { }
    .logo-placeholder { font-size: 28px; font-weight: bold; color: #1565C0; }
    .doc-info { text-align: right; font-size: 12px; color: #757575; }
    h1 { font-size: 22px; color: #1565C0; margin-bottom: 4px; }
    h2 { font-size: 15px; color: #424242; background: #E3F2FD; padding: 6px 12px; border-left: 4px solid #1565C0; margin: 20px 0 12px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 24px; }
    .field { margin-bottom: 8px; }
    .label { font-size: 10px; color: #757575; text-transform: uppercase; letter-spacing: 0.5px; }
    .value { font-size: 13px; color: #212121; font-weight: 600; border-bottom: 1px solid #E0E0E0; padding-bottom: 3px; min-height: 20px; }
    .foto-equipo { max-width: 280px; max-height: 200px; border: 1px solid #E0E0E0; border-radius: 8px; margin: 8px 0; }
    .sin-foto { color: #BDBDBD; font-style: italic; font-size: 13px; }
    .condicion-badge { display: inline-block; padding: 3px 10px; border-radius: 12px; font-size: 12px; font-weight: 600; }
    .condicion-nuevo { background: #E8F5E9; color: #2E7D32; }
    .condicion-bueno { background: #E3F2FD; color: #1565C0; }
    .condicion-regular { background: #FFF8E1; color: #F57F17; }
    .condicion-malo { background: #FFEBEE; color: #C62828; }
    .firma-section { display: flex; gap: 40px; margin-top: 32px; border-top: 1px solid #E0E0E0; padding-top: 24px; }
    .firma-box { flex: 1; text-align: center; }
    .firma-img { max-width: 180px; max-height: 80px; border-bottom: 2px solid #212121; padding-bottom: 4px; }
    .sin-firma { height: 60px; border-bottom: 2px solid #212121; display: flex; align-items: flex-end; justify-content: center; color: #BDBDBD; font-style: italic; font-size: 12px; }
    .firma-label { font-size: 11px; color: #757575; margin-top: 4px; }
    .firma-nombre { font-size: 13px; font-weight: 600; }
    .footer { margin-top: 32px; font-size: 10px; color: #BDBDBD; text-align: center; border-top: 1px solid #E0E0E0; padding-top: 12px; }
    .acuerdo { font-size: 12px; color: #424242; line-height: 1.6; background: #FAFAFA; border: 1px solid #E0E0E0; border-radius: 6px; padding: 12px; margin: 16px 0; }
    .folio { font-size: 13px; font-weight: bold; color: #1565C0; }
    .estado-badge { display: inline-block; padding: 2px 8px; border-radius: 10px; font-size: 11px; font-weight: 600; }
    .estado-activa { background: #E8F5E9; color: #2E7D32; }
    .estado-baja { background: #FFEBEE; color: #C62828; }
  </style>
</head>
<body>
  <div class="header">
    <div class="header-title">
      <div class="logo-placeholder">TI Responsivas</div>
      <h1>Responsiva de Equipo Electrónico</h1>
    </div>
    <div class="doc-info">
      <div class="folio">Folio: ${responsiva.folio || responsiva.id?.substring(0, 8).toUpperCase()}</div>
      <div>Fecha: ${fecha}</div>
      <div><span class="estado-badge estado-${responsiva.estado || 'activa'}">${(responsiva.estado || 'activa').toUpperCase()}</span></div>
    </div>
  </div>

  <h2>Datos del Empleado</h2>
  <div class="grid">
    <div class="field">
      <div class="label">Nombre completo</div>
      <div class="value">${responsiva.empleadoNombre || '—'}</div>
    </div>
    <div class="field">
      <div class="label">Número de empleado</div>
      <div class="value">${responsiva.empleadoNumero || '—'}</div>
    </div>
    <div class="field">
      <div class="label">Departamento</div>
      <div class="value">${responsiva.empleadoDepartamento || '—'}</div>
    </div>
    <div class="field">
      <div class="label">Puesto</div>
      <div class="value">${responsiva.empleadoPuesto || '—'}</div>
    </div>
    <div class="field">
      <div class="label">Correo electrónico</div>
      <div class="value">${responsiva.empleadoEmail || '—'}</div>
    </div>
    <div class="field">
      <div class="label">Teléfono de extensión</div>
      <div class="value">${responsiva.empleadoExtension || '—'}</div>
    </div>
  </div>

  <h2>Datos del Equipo</h2>
  <div class="grid">
    <div class="field">
      <div class="label">Tipo de equipo</div>
      <div class="value">${responsiva.equipoTipo || '—'}</div>
    </div>
    <div class="field">
      <div class="label">Marca / Modelo</div>
      <div class="value">${responsiva.equipoMarca || '—'} ${responsiva.equipoModelo || ''}</div>
    </div>
    <div class="field">
      <div class="label">Número de serie</div>
      <div class="value">${responsiva.equipoSerie || '—'}</div>
    </div>
    <div class="field">
      <div class="label">Número de inventario</div>
      <div class="value">${responsiva.equipoInventario || '—'}</div>
    </div>
    <div class="field">
      <div class="label">Código QR / Asset Tag</div>
      <div class="value">${responsiva.equipoQR || '—'}</div>
    </div>
    <div class="field">
      <div class="label">Condición del equipo</div>
      <div class="value">
        <span class="condicion-badge condicion-${(responsiva.equipoCondicion || 'bueno').toLowerCase()}">
          ${responsiva.equipoCondicion || '—'}
        </span>
      </div>
    </div>
    <div class="field" style="grid-column: 1 / -1;">
      <div class="label">Accesorios incluidos</div>
      <div class="value">${responsiva.equipoAccesorios || '—'}</div>
    </div>
    <div class="field" style="grid-column: 1 / -1;">
      <div class="label">Observaciones</div>
      <div class="value">${responsiva.observaciones || '—'}</div>
    </div>
  </div>

  ${responsiva.fotoURL ? `<h2>Fotografía del Equipo</h2>${fotoHTML}` : ''}

  <div class="acuerdo">
    <strong>Términos y condiciones:</strong> El empleado que recibe el equipo se compromete a darle el uso
    adecuado exclusivamente para actividades laborales, a mantenerlo en buenas condiciones, a reportar
    cualquier falla o deterioro al área de TI, y a devolverlo en las mismas condiciones al término de
    su relación laboral o cuando el departamento de TI lo requiera. El incumplimiento podrá dar lugar
    a las acciones disciplinarias o legales correspondientes.
  </div>

  <div class="firma-section">
    <div class="firma-box">
      ${firmaHTML}
      <div class="firma-nombre">${responsiva.empleadoNombre || '___________________________'}</div>
      <div class="firma-label">Firma del empleado que recibe</div>
    </div>
    <div class="firma-box">
      <div class="sin-firma"></div>
      <div class="firma-nombre">${responsiva.entregadoPor || '___________________________'}</div>
      <div class="firma-label">Firma del responsable de TI</div>
    </div>
  </div>

  <div class="footer">
    Documento generado digitalmente por el Sistema de Responsivas TI · ${fecha} · Folio ${responsiva.folio || responsiva.id?.substring(0, 8).toUpperCase()}
  </div>
</body>
</html>`;
}

export async function generarYCompartirPDF(responsiva) {
  const html = generarHTMLResponsiva(responsiva);
  const { uri } = await Print.printToFileAsync({ html, base64: false });
  await Sharing.shareAsync(uri, {
    mimeType: 'application/pdf',
    dialogTitle: `Responsiva ${responsiva.empleadoNombre}`,
    UTI: 'com.adobe.pdf',
  });
  return uri;
}

export async function previsualizarPDF(responsiva) {
  const html = generarHTMLResponsiva(responsiva);
  await Print.printAsync({ html });
}
