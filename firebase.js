// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from 'firebase/auth';
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDRm562111WUgaOl7ealev-8Yubn9KmoMs",
  authDomain: "ai-health-app-4e32e.firebaseapp.com",
  projectId: "ai-health-app-4e32e",
  storageBucket: "ai-health-app-4e32e.firebasestorage.app",
  messagingSenderId: "863761243775",
  appId: "1:863761243775:web:1b5b252746d2057696e94a",
  measurementId: "G-LBMK17P95L"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const db = getFirestore(app);


export { auth, db };
