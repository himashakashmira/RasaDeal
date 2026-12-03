import { useEffect, useState } from "react"
import { View, Image, Text, StyleSheet } from "react-native"
import { Slot, useRouter, useSegments } from "expo-router"
import { SafeAreaView } from "react-native-safe-area-context"
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming
} from "react-native-reanimated"
import { onAuthStateChanged } from "firebase/auth"
import { auth } from "../config/firebase"
import { useAuthStore } from "../store/useAuthStore"
import { COLORS } from "../constants/theme"

const RootLayout = () => {
    const { user, isAuthReady, setUser, setAuthReady } = useAuthStore()
    const [splashDone, setSplashDone] = useState(false)
    const segments = useSegments()
    const router = useRouter()

    const barWidth = useSharedValue(0)

    // animate loading bar when app opens
    useEffect(() => {
        barWidth.value = withTiming(1200, { duration: 7000 })

        const timer = setTimeout(() => {
            setSplashDone(true)
        }, 2350)

        return () => clearTimeout(timer)
    }, [])

    useEffect(() => {
        const unsub = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser)
            setAuthReady(true)
        })
        return unsub
    }, [])

    useEffect(() => {
        if (!isAuthReady || !splashDone) return

        const inAuthGroup = (segments as string[])[0] === "(auth)"

        if (!user && !inAuthGroup) {
            router.replace("/login")
        } else if (user && inAuthGroup) {
            router.replace("/home")
        }
    }, [user, isAuthReady, splashDone, segments])

    const barStyle = useAnimatedStyle(() => ({
        width: barWidth.value
    }))

    return (
        <View style={{ flex: 1 }}>
            <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
                <Slot />
            </SafeAreaView>

            {(!splashDone || !isAuthReady) && (
                <View style={styles.splashOverlay}>
                    <Image
                        source={require("../../assets/images/splash1.png")}
                        style={styles.splashImg}
                        resizeMode="cover"
                    />

                    <View style={styles.loaderBox}>
                        <Text style={styles.loadingText}>Loading fresh deals...</Text>
                        <View style={styles.track}>
                            <Animated.View style={[styles.fill, barStyle]} />
                        </View>
                    </View>
                </View>
            )}
        </View>
    )
}

const styles = StyleSheet.create({
    splashOverlay: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 99,
        backgroundColor: "#FAF7F2"
    },
    splashImg: {
        width: "100%",
        height: "100%"
    },
    loaderBox: {
        position: "absolute",
        bottom: 52,
        alignSelf: "center",
        alignItems: "center",
        backgroundColor: "rgba(15, 23, 42, 0.72)",
        paddingHorizontal: 20,
        paddingVertical: 14,
        borderRadius: 20
    },
    loadingText: {
        color: "#FFFFFF",
        fontSize: 13,
        fontWeight: "700",
        marginBottom: 8
    },
    track: {
        width: 240,
        height: 8,
        borderRadius: 4,
        backgroundColor: "rgba(255, 255, 255, 0.28)",
        overflow: "hidden"
    },
    fill: {
        height: 8,
        borderRadius: 4,
        backgroundColor: COLORS.accent
    }
})

export default RootLayout