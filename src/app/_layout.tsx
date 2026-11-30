import { useEffect } from 'react';
import { Slot, useRouter, useSegments } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../config/firebase';
import { useAuthStore } from '../store/useAuthStore';
import { COLORS } from '../constants/theme';

export default function RootLayout() {
    const { user, isAuthReady, setUser, setAuthReady } = useAuthStore();
    const segments = useSegments();
    const router = useRouter();

    // listen firebase auth state
    useEffect(() => {
        const unsub = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            setAuthReady(true);
        });
        return unsub;
    }, []);

    // redirect when user login or logout
    useEffect(() => {
        if (!isAuthReady) return;

        const inAuthGroup = segments[0] === '(auth)';

        if (!user && !inAuthGroup) {
            router.replace('/login');
        } else if (user && inAuthGroup) {
            router.replace('/home');
        }
    }, [user, isAuthReady, segments]);

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
            <Slot />
        </SafeAreaView>
    );
}