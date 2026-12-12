import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDybzU1onBBMbhQ4ASTmoP5pFedLrDw4uI",
  authDomain: "vietlab-3386a.firebaseapp.com",
  projectId: "vietlab-3386a",
  storageBucket: "vietlab-3386a.firebasestorage.app",
  messagingSenderId: "1028490780408",
  appId: "1:1028490780408:web:02245d586fd9e0430fa50d",
  measurementId: "G-VPBX5RHPLM"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);