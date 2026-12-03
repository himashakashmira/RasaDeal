import { useState } from "react"
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Image
} from "react-native"
import { Link } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated"
import { useAuthStore } from "../../store/useAuthStore"
import { COLORS } from "../../constants/theme"

const FOOD_BANNER =
    "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80"

const LoginScreen = () => {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [showPass, setShowPass] = useState(false)

    const { login, isLoading, error, clearError } = useAuthStore()

    // user login handle
    const handleLogin = async () => {
        if (!email.trim() || !password) return
        await login(email, password)
    }

    return (
        <View style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={styles.flex}
            >
                <ScrollView
                    contentContainerStyle={styles.scroll}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <Animated.View entering={FadeInDown.duration(500)} style={styles.topSection}>
                        <View style={styles.heroCard}>
                            <Image
                                source={{ uri: FOOD_BANNER }}
                                style={StyleSheet.absoluteFillObject}
                                resizeMode="cover"
                            />
                            <View style={styles.heroOverlay}>
                                {/* logo image hadagaththama me View eka wenuwata Image eka danna */}
                                <View style={styles.logoCircle}>
                                    <Ionicons name="restaurant" size={32} color={COLORS.accent} />
                                </View>
                                <Text style={styles.brandText}>
                                    Rasa<Text style={{ color: COLORS.accent }}>Deal</Text>
                                </Text>
                                <Text style={styles.tagline}>Good Food. Great Deals.</Text>
                            </View>
                        </View>
                    </Animated.View>

                    <Animated.View entering={FadeInUp.duration(550).delay(100)} style={styles.formWrap}>
                        <Text style={styles.title}>Welcome Back!</Text>
                        <Text style={styles.sub}>Login to rescue fresh food near you</Text>

                        {error && (
                            <View style={styles.errorBox}>
                                <Ionicons name="alert-circle" size={18} color={COLORS.danger} />
                                <Text style={styles.errorText}>{error}</Text>
                            </View>
                        )}

                        <View style={styles.inputBox}>
                            <Ionicons name="mail-outline" size={20} color={COLORS.textMuted} />
                            <TextInput
                                style={styles.input}
                                placeholder="Email Address"
                                placeholderTextColor={COLORS.textMuted}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                value={email}
                                onChangeText={(t) => {
                                    if (error) clearError()
                                    setEmail(t)
                                }}
                            />
                        </View>

                        <View style={styles.inputBox}>
                            <Ionicons name="lock-closed-outline" size={20} color={COLORS.textMuted} />
                            <TextInput
                                style={styles.input}
                                placeholder="Password"
                                placeholderTextColor={COLORS.textMuted}
                                secureTextEntry={!showPass}
                                value={password}
                                onChangeText={(t) => {
                                    if (error) clearError()
                                    setPassword(t)
                                }}
                            />
                            <TouchableOpacity onPress={() => setShowPass(!showPass)}>
                                <Ionicons
                                    name={showPass ? "eye-off-outline" : "eye-outline"}
                                    size={20}
                                    color={COLORS.textMuted}
                                />
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            style={[styles.loginBtn, isLoading && styles.btnDisabled]}
                            onPress={handleLogin}
                            disabled={isLoading}
                            activeOpacity={0.85}
                        >
                            {isLoading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.loginBtnText}>Login</Text>
                            )}
                        </TouchableOpacity>

                        <View style={styles.infoPill}>
                            <Ionicons name="leaf" size={15} color={COLORS.primary} />
                            <Text style={styles.infoText}>Save up to 60% & reduce food waste</Text>
                        </View>

                        <View style={styles.footer}>
                            <Text style={styles.footerText}>Don&apos;t have an account? </Text>
                            <Link href="/register" asChild>
                                <TouchableOpacity onPress={clearError}>
                                    <Text style={styles.signUpText}>Sign Up</Text>
                                </TouchableOpacity>
                            </Link>
                        </View>
                    </Animated.View>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    )
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    flex: { flex: 1 },
    scroll: { flexGrow: 1, paddingBottom: 30 },
    topSection: { padding: 16, paddingTop: 12 },
    heroCard: {
        height: 210,
        borderRadius: 28,
        overflow: "hidden",
        backgroundColor: COLORS.primary
    },
    heroOverlay: {
        flex: 1,
        backgroundColor: "rgba(20, 61, 34, 0.78)",
        justifyContent: "center",
        alignItems: "center",
        padding: 20
    },
    logoCircle: {
        width: 68,
        height: 68,
        borderRadius: 34,
        backgroundColor: "#FFFFFF",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 10
    },
    brandText: { fontSize: 32, fontWeight: "900", color: "#FFFFFF", letterSpacing: 0.5 },
    tagline: { fontSize: 13, color: "#E2E8F0", fontWeight: "600", marginTop: 4 },
    formWrap: { paddingHorizontal: 24, paddingTop: 14 },
    title: { fontSize: 26, fontWeight: "800", color: COLORS.text, textAlign: "center" },
    sub: {
        fontSize: 14,
        color: COLORS.textMuted,
        textAlign: "center",
        marginTop: 4,
        marginBottom: 22
    },
    errorBox: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FEE2E2",
        padding: 12,
        borderRadius: 12,
        marginBottom: 16,
        gap: 8
    },
    errorText: { color: COLORS.danger, fontSize: 13, fontWeight: "500", flex: 1 },
    inputBox: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 16,
        paddingHorizontal: 16,
        marginBottom: 14,
        height: 54,
        gap: 10
    },
    input: { flex: 1, fontSize: 15, color: COLORS.text },
    loginBtn: {
        backgroundColor: COLORS.accent,
        height: 54,
        borderRadius: 27,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 8,
        shadowColor: COLORS.accent,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4
    },
    btnDisabled: { opacity: 0.7 },
    loginBtnText: { color: "#FFFFFF", fontSize: 16, fontWeight: "800" },
    infoPill: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: COLORS.successLight,
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: 20,
        marginTop: 20,
        alignSelf: "center",
        gap: 6
    },
    infoText: { color: COLORS.primary, fontSize: 12, fontWeight: "700" },
    footer: { flexDirection: "row", justifyContent: "center", marginTop: 22 },
    footerText: { color: COLORS.textMuted, fontSize: 14 },
    signUpText: { color: COLORS.primary, fontSize: 14, fontWeight: "800" }
})

export default LoginScreen