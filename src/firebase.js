// ✅ firebase.js — Final Stable Version
import { initializeApp } from "firebase/app";
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from "firebase/firestore";
import { getStorage } from "firebase/storage";

/**
 * 🧩 Firebase Config (from .env file)
 * Make sure you have these variables in your .env:
 * 
 * REACT_APP_FIREBASE_API_KEY=xxxx
 * REACT_APP_FIREBASE_AUTH_DOMAIN=xxxx
 * REACT_APP_FIREBASE_PROJECT_ID=xxxx
 * REACT_APP_FIREBASE_STORAGE_BUCKET=xxxx
 * REACT_APP_FIREBASE_MESSAGING_SENDER_ID=xxxx
 * REACT_APP_FIREBASE_APP_ID=xxxx
 * REACT_APP_FIREBASE_MEASUREMENT_ID=xxxx
 */

const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID,
  measurementId: process.env.REACT_APP_FIREBASE_MEASUREMENT_ID,
};

// 🧠 Initialize Firebase App
let app;
try {
  app = initializeApp(firebaseConfig);
  console.log("✅ Firebase initialized successfully!");
} catch (err) {
  console.error("❌ Firebase initialization failed:", err);
  throw new Error("Firebase setup error — check .env or network");
}

// 🧠 Initialize Firestore with new persistent cache system
let db;
try {
  db = initializeFirestore(app, {
    localCache: persistentLocalCache({
      tabManager: persistentMultipleTabManager(),
    }),
  });
  console.log("🗄️ Firestore ready with persistent local cache + multi-tab sync");
} catch (err) {
  console.error("⚠️ Firestore initialization error:", err);
}

// 🧠 Firebase Storage setup
let storage;
try {
  storage = getStorage(app);
  console.log("📦 Firebase Storage connected successfully");
} catch (err) {
  console.error("⚠️ Storage initialization error:", err);
}

// ✅ Export ready-to-use instances
export { app, db, storage };