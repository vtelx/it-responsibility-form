import { DEMO_MODE } from '../constants/demoData';

// En modo demo no inicializamos Firebase
export const db = null;
export const storage = null;
export const auth = DEMO_MODE ? null : (() => {
  const { initializeApp } = require('firebase/app');
  const { getAuth } = require('firebase/auth');
  const app = initializeApp({
    apiKey: 'TU_API_KEY',
    authDomain: 'TU_AUTH_DOMAIN',
    projectId: 'TU_PROJECT_ID',
    storageBucket: 'TU_STORAGE_BUCKET',
    messagingSenderId: 'TU_MESSAGING_SENDER_ID',
    appId: 'TU_APP_ID',
  });
  return getAuth(app);
})();

export default null;
