import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Las credenciales viven en variables de entorno (.env, no se sube a git).
// Copia .env.example a .env y completa con los valores de tu proyecto Firebase.
const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const hasConfig = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

// Si no hay configuración (ej. desarrollo local sin .env), la app cae a modo
// "solo localStorage" en vez de romperse. Ver storageService.js.
let app = null;
let auth = null;
let db = null;

if (hasConfig) {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
} else {
    console.warn(
        '[Royal Car] No se encontró configuración de Firebase (variables VITE_FIREBASE_*). ' +
        'La app funcionará en modo local (localStorage) sin sincronización ni login.'
    );
}

export { auth, db, hasConfig };
