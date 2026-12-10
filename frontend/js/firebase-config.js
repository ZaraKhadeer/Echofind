// Import Firebase modules
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { 
    getAuth, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut, 
    onAuthStateChanged,
    updateProfile,
    sendPasswordResetEmail,
    GoogleAuthProvider,
    signInWithPopup,
    signInWithRedirect,
    getRedirectResult
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { 
    getFirestore, 
    collection, 
    addDoc, 
    getDocs, 
    getDoc, 
    doc, 
    updateDoc, 
    deleteDoc, 
    query, 
    where, 
    orderBy, 
    limit,
    serverTimestamp,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { 
    getStorage, 
    ref, 
    uploadBytes, 
    getDownloadURL,
    deleteObject
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js";

// 🔥 REPLACE THIS WITH YOUR ACTUAL FIREBASE CONFIGURATION 🔥
// Go to Firebase Console → Project Settings → General → Your apps
const firebaseConfig = {
  apiKey: "AIzaSyCrH02peL_PlkoQ8JtVcfA43l-dQGpeoxA",
  authDomain: "echofind-54403.firebaseapp.com",
  projectId: "echofind-54403",
  storageBucket: "echofind-54403.firebasestorage.app",
  messagingSenderId: "723525534944",
  appId: "1:723525534944:web:501ebd5dac269bb3d87c85"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// Initialize Google Provider
const googleProvider = new GoogleAuthProvider();

// Export everything
export { 
    auth, 
    db, 
    storage,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    updateProfile,
    sendPasswordResetEmail,
    GoogleAuthProvider,
    googleProvider,
    signInWithPopup,
    signInWithRedirect,
    getRedirectResult,
    collection,
    addDoc,
    getDocs,
    getDoc,
    doc,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    limit,
    serverTimestamp,
    onSnapshot,
    ref,
    uploadBytes,
    getDownloadURL,
    deleteObject
};