import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyCThJzZWKb28VscSen-Pj-96SMStkQQ3Qg",
  authDomain: "net-worth-tracker-454b3.firebaseapp.com",
  projectId: "net-worth-tracker-454b3",
  storageBucket: "net-worth-tracker-454b3.firebasestorage.app",
  messagingSenderId: "211323296931",
  appId: "1:211323296931:web:ab6903e52a5b430cd93316",
  measurementId: "G-2MB75BWY1V"
};

let app = null;
let auth = null;
let googleProvider = null;
let isFirebaseSupported = false;

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  googleProvider = new GoogleAuthProvider();
  isFirebaseSupported = true;
  console.log('Firebase Auth: Initialized successfully with embedded console credentials.');
} catch (error) {
  console.warn('Firebase Auth: SDK initialization error.', error);
}

export { auth, googleProvider, isFirebaseSupported };
export default app;
