// src/services/firebase.js
// Firebase initialization — replace config with your own project credentials.
// Centralising here means only one place to update if keys change.

import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  getDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';

// ─── Firebase Config ────────────────────────────────────────────────────────
// IMPORTANT: Replace with your actual Firebase project config from
// https://console.firebase.google.com → Project Settings → Your Apps
const firebaseConfig = {
  apiKey:            process.env.REACT_APP_FIREBASE_API_KEY            || "YOUR_API_KEY",
  authDomain:        process.env.REACT_APP_FIREBASE_AUTH_DOMAIN        || "YOUR_AUTH_DOMAIN",
  projectId:         process.env.REACT_APP_FIREBASE_PROJECT_ID         || "YOUR_PROJECT_ID",
  storageBucket:     process.env.REACT_APP_FIREBASE_STORAGE_BUCKET     || "YOUR_STORAGE_BUCKET",
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID|| "YOUR_SENDER_ID",
  appId:             process.env.REACT_APP_FIREBASE_APP_ID             || "YOUR_APP_ID",
};

// ─── Init ────────────────────────────────────────────────────────────────────
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db   = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

// ─── Auth helpers ─────────────────────────────────────────────────────────────
export const signInWithGoogle      = () => signInWithPopup(auth, googleProvider);
export const signUpWithEmail       = (email, pw, name) =>
  createUserWithEmailAndPassword(auth, email, pw).then(async (cred) => {
    await updateProfile(cred.user, { displayName: name });
    return cred;
  });
export const signInWithEmail       = (email, pw) => signInWithEmailAndPassword(auth, email, pw);
export const logOut                = () => signOut(auth);
export const onAuthChange          = (cb) => onAuthStateChanged(auth, cb);

// ─── Firestore helpers ───────────────────────────────────────────────────────
/** Returns the problems sub-collection reference for a given user */
const userProblemsRef = (uid) => collection(db, 'users', uid, 'problems');

export const addProblem = (uid, data) =>
  addDoc(userProblemsRef(uid), { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });

export const updateProblem = (uid, id, data) =>
  updateDoc(doc(db, 'users', uid, 'problems', id), { ...data, updatedAt: serverTimestamp() });

export const deleteProblem = (uid, id) =>
  deleteDoc(doc(db, 'users', uid, 'problems', id));

export const fetchProblems = async (uid) => {
  const q = query(userProblemsRef(uid), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({
    id: d.id,
    ...d.data(),
    // Normalise Firestore Timestamp → JS Date for consistent downstream usage
    createdAt: d.data().createdAt?.toDate?.() ?? new Date(),
    updatedAt: d.data().updatedAt?.toDate?.() ?? new Date(),
  }));
};

export { serverTimestamp, Timestamp };
