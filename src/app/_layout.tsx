import { useEffect } from "react"
import { Slot, useRouter, useSegments } from "expo-router"
import { SafeAreaView } from "react-native-safe-area-context"
import { onAuthStateChanged } from "firebase/auth"
import { auth } from "../config/firebase"
import { useAuthStore } from "../store/useAuthStore"
import { COLORS } from "../constants/theme"

const RootLayout = () => {
    const { user, isAuthReady, setUser, setAuthReady } = useAuthStore()
    const segments = useSegments()
    const router = useRouter()

    useEffect(() => {
        const unsub = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser)
            setAuthReady(true)
        })
        return unsub
    }, [])

    useEffect(() => {
        if (!isAuthReady) return

        const inAuthGroup = (segments as string[])[0] === "(auth)"

        if (!user && !inAuthGroup) {
            router.replace("/login")
        } else if (user && inAuthGroup) {
            router.replace("/home")
        }
    }, [user, isAuthReady, segments])

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
            <Slot />
        </SafeAreaView>
    )
}

export default RootLayout