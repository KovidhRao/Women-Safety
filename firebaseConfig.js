import AsyncStorage from "@react-native-async-storage/async-storage";
import { getApps, initializeApp } from "firebase/app";
import {
  getAuth,
  getReactNativePersistence,
  initializeAuth,
} from "firebase/auth";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBtv3B7uTzVVIPNln6ZF7JH2oy1YNw-_BM",
  authDomain: "women-safety-app-5340a.firebaseapp.com",
  projectId: "women-safety-app-5340a",
  storageBucket: "women-safety-app-5340a.firebasestorage.app",
  messagingSenderId: "30712570190",
  appId: "1:30712570190:web:de95073ea6f36dabea3e1f",
  measurementId: "G-9FHGJVNSBX"
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);

let authInstance;
try {
  authInstance = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch {
  authInstance = getAuth(app);
}

export const auth = authInstance;