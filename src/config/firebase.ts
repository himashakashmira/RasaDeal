import { initializeApp, getApps, getApp } from 'firebase/app';
import * as FirebaseAuth from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
    apiKey: "AIzaSyDt2ddjt92vlLvXqAanVClqbUv5fujGaao",
    authDomain: "rasadeal-a297d.firebaseapp.com",
    projectId: "rasadeal-a297d",
    storageBucket: "rasadeal-a297d.firebasestorage.app",
    messagingSenderId: "440221274625",
    appId: "1:440221274625:web:2f023ee2276144d2866600"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

let auth: FirebaseAuth.Auth;
try {
    const getRNPersistence = (FirebaseAuth as any).getReactNativePersistence;
    auth = getRNPersistence
        ? FirebaseAuth.initializeAuth(app, {
            persistence: getRNPersistence(AsyncStorage),
        })
        : FirebaseAuth.getAuth(app);
} catch {
    auth = FirebaseAuth.getAuth(app);
}

const db = getFirestore(app);

export { app, auth, db };