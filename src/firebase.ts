import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDbzb8HWC8miFDQIsX3LD6YR0tAfWVbvms",
  authDomain: "store-a7.firebaseapp.com",
  projectId: "store-a7",
  storageBucket: "store-a7.firebasestorage.app",
  messagingSenderId: "790046393962",
  appId: "1:790046393962:web:7c527d121595add766ec13",
  measurementId: "G-8946XWDFME"
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Firebase Services
const auth = getAuth(app);
const db = getFirestore(app);

// Analytics is only supported in browser environments
let analytics = null;
if (typeof window !== "undefined") {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  });
}

export { app, auth, db, analytics };
