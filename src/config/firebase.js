// Firebase configuration
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyCSNvMtxUIxRoYW7Spk6tHBZDbcXYRjB0Y",
  authDomain: "crop-chain-gtet.firebaseapp.com",
  projectId: "crop-chain-gtet",
  storageBucket: "crop-chain-gtet.firebasestorage.app",
  messagingSenderId: "219825700803",
  appId: "1:219825700803:web:0ed987ee95d110e2258776",
  measurementId: "G-73MVF1EWTK"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

// Google Auth Provider
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
  hd: '*' // Allow any domain
});

// Add required scopes
googleProvider.addScope('email');
googleProvider.addScope('profile');

export default app;