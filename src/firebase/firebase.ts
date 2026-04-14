import AsyncStorage from "@react-native-async-storage/async-storage";
import { initializeApp } from "firebase/app";
import { initializeAuth } from "firebase/auth";
// @ts-ignore
import { getReactNativePersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDCvVOv5kU6mst0fZmhVjd2AfxnwbcmBRQ",
  authDomain: "meal-rotation-planner.firebaseapp.com",
  projectId: "meal-rotation-planner",
  storageBucket: "meal-rotation-planner.firebasestorage.app",
  messagingSenderId: "526382412300",
  appId: "1:526382412300:web:0bb0a471bc259576b07429",
  measurementId: "G-S2HZEWJ9LR",
};

const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export const db = getFirestore(app);