import { getApps, initializeApp, cert, type App } from 'firebase-admin/app';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { getAuth, type Auth } from 'firebase-admin/auth';

const g = globalThis as unknown as {
  __firebaseAdminApp?: App;
  __firebaseAdminDb?: Firestore;
  __firebaseAdminAuth?: Auth;
};

function getAdminApp(): App {
  if (!g.__firebaseAdminApp) {
    const projectId = process.env['FIREBASE_PROJECT_ID'];
    const clientEmail = process.env['FIREBASE_CLIENT_EMAIL'];
    const privateKey = process.env['FIREBASE_PRIVATE_KEY']?.replace(/\\n/g, '\n');

    if (!projectId || !clientEmail || !privateKey) {
      throw new Error('Variáveis de ambiente do Firebase Admin não configuradas');
    }

    const existing = getApps().find(a => a.name === '[DEFAULT]');
    g.__firebaseAdminApp = existing ?? initializeApp({
      credential: cert({ projectId, clientEmail, privateKey }),
    });
  }
  return g.__firebaseAdminApp;
}

export function getDb(): Firestore {
  if (!g.__firebaseAdminDb) {
    getAdminApp();
    const firestore = getFirestore();
    try {
      firestore.settings({ ignoreUndefinedProperties: true });
    } catch {
    }
    g.__firebaseAdminDb = firestore;
  }
  return g.__firebaseAdminDb;
}

export function getAdminAuth(): Auth {
  if (!g.__firebaseAdminAuth) {
    getAdminApp();
    g.__firebaseAdminAuth = getAuth();
  }
  return g.__firebaseAdminAuth;
}
