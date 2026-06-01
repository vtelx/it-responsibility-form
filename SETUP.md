# Configuración inicial — TI Responsivas

## 1. Crear proyecto Firebase

1. Ve a https://console.firebase.google.com
2. Crea un nuevo proyecto (ej. "ti-responsivas")
3. Activa **Authentication** → Proveedores → **Correo/Contraseña**
4. Crea el primer usuario en Authentication → Users → Add user
5. Activa **Firestore Database** → Crear base de datos → Modo producción
6. Activa **Storage** → Comenzar

## 2. Configurar credenciales en la app

Edita el archivo `src/services/firebase.js` y reemplaza los valores:

```js
const firebaseConfig = {
  apiKey: 'tu-api-key',
  authDomain: 'tu-proyecto.firebaseapp.com',
  projectId: 'tu-proyecto',
  storageBucket: 'tu-proyecto.appspot.com',
  messagingSenderId: '123456789',
  appId: '1:123456789:web:abcdef',
};
```

Encuéntralos en: Firebase Console → Configuración del proyecto → Tu aplicación → Config SDK

## 3. Reglas de Firestore

En Firebase Console → Firestore → Reglas:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /responsivas/{id} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## 4. Reglas de Storage

En Firebase Console → Storage → Reglas:

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /responsivas/{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## 5. Ejecutar la app

```bash
cd responsivas-app
npx expo start
```

Escanea el QR con la app **Expo Go** desde tu teléfono (iOS o Android).

## Estructura de pantallas

- **Login** — Autenticación con correo/contraseña
- **Inicio** — Lista de responsivas con búsqueda y filtros
- **Nueva responsiva** (4 pasos):
  1. Datos del empleado
  2. Datos del equipo + escaneo QR
  3. Fotografía del equipo
  4. Firma digital
- **Detalle** — Ver, exportar PDF, dar de baja, eliminar
- **Estadísticas** — Gráficas de equipos, condiciones, departamentos
