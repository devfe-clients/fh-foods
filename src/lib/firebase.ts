import { initializeApp, getApps } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getAuth, GoogleAuthProvider, type Auth } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env['VITE_FIREBASE_API_KEY'],
  authDomain: import.meta.env['VITE_FIREBASE_AUTH_DOMAIN'],
  projectId: import.meta.env['VITE_FIREBASE_PROJECT_ID'],
  storageBucket: import.meta.env['VITE_FIREBASE_STORAGE_BUCKET'],
  messagingSenderId: import.meta.env['VITE_FIREBASE_MESSAGING_SENDER_ID'],
  appId: import.meta.env['VITE_FIREBASE_APP_ID'],
  measurementId: import.meta.env['VITE_FIREBASE_MEASUREMENT_ID'],
};

export const app = !getApps().length ? initializeApp(firebaseConfig) : getApps()[0];

// Public tasting pages must not start Auth/Analytics or require Firebase credentials.
export let analytics: ReturnType<typeof getAnalytics> | null = null;
let browserAuth: Auth | undefined;
function getBrowserAuth():Auth{
  if(typeof window==='undefined')throw new Error('Autenticação disponível apenas no navegador');
  if(!firebaseConfig.apiKey)throw new Error('Acesso da equipe indisponível: configuração Firebase ausente');
  if(!browserAuth){
    browserAuth=getAuth(app);
    if(firebaseConfig.appId&&firebaseConfig.measurementId){
      void isSupported().then(yes=>{if(yes)analytics=getAnalytics(app);}).catch(()=>{});
    }
  }
  return browserAuth;
}
export const auth=new Proxy({} as Auth,{
  get(_target,key){const instance=getBrowserAuth();const value=Reflect.get(instance,key,instance);return typeof value==='function'?value.bind(instance):value;},
});
export const googleProvider = new GoogleAuthProvider();