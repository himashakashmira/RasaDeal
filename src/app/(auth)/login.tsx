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
    Image,
    Modal,
    Alert
} from "react-native"
import { Link } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated"
import { useAuthStore } from "../../store/useAuthStore"
import { COLORS } from "../../constants/theme"

const LoginScreen = () => {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [showPass, setShowPass] = useState(false)

    // forgot password modal state
    const [showForgot, setShowForgot] = useState(false)
    const [resetEmail, setResetEmail] = useState("")

    const { login, resetPassword, isLoading, error, clearError } = useAuthStore()

    // user login handle
    const handleLogin = async () => {
        if (!email.trim() || !password) return
        await login(email, password)
    }

    const handleSendReset = async () => {
        if (!resetEmail.trim()) {
            Alert.alert("Missing Email", "Please enter your email address.")
            return
        }
        const ok = await resetPassword(resetEmail)
        if (ok) {
            setShowForgot(false)
            Alert.alert("Reset Link Sent 📧", "Please check your inbox (and spam folder).")
        }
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
                    <Animated.View entering={FadeInDown.duration(500)} style={styles.logoSection}>
                        <Image
                            source={require("../../../assets/images/logo1.png")}
                            style={styles.logoImg}
                            resizeMode="contain"
                        />
                        <Text style={styles.title}>Welcome Back!</Text>
                        <Text style={styles.sub}>Login to rescue fresh food deals near you</Text>
                    </Animated.View>

                    <Animated.View entering={FadeInUp.duration(550).delay(100)} style={styles.formWrap}>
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
                            style={styles.forgotWrap}
                            onPress={() => {
                                clearError()
                                setResetEmail(email)
                                setShowForgot(true)
                            }}
                        >
                            <Text style={styles.forgotText}>Forgot Password?</Text>
                        </TouchableOpacity>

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

            {/* Forgot Password Modal */}
            <Modal visible={showForgot} transparent animationType="fade">
                <View style={styles.modalBg}>
                    <View style={styles.modalCard}>
                        <Text style={styles.modalTitle}>Reset Password 🔐</Text>
                        <Text style={styles.modalSub}>
                            Enter your account email and we will send you a password reset link.
                        </Text>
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
                                placeholder="you@example.com"
                                placeholderTextColor={COLORS.textMuted}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                value={resetEmail}
                                onChangeText={setResetEmail}
                            />
                        </View>

                        <View style={styles.modalBtns}>
                            <TouchableOpacity
                                style={styles.cancelBtn}
                                onPress={() => setShowForgot(false)}
                            >
                                <Text style={styles.cancelText}>Cancel</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.sendBtn}
                                onPress={handleSendReset}
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    <ActivityIndicator color="#fff" size="small" />
                                ) : (
                                    <Text style={styles.sendText}>Send Link</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    )
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    flex: { flex: 1 },
    scroll: { flexGrow: 1, justifyContent: "center", paddingBottom: 30 },
    logoSection: { alignItems: "center", paddingHorizontal: 24, paddingTop: 20 },
    logoImg: {
        width: 310,
        height: 215,
        marginVertical: -14
    },
    title: { fontSize: 28, fontWeight: "800", color: COLORS.text, textAlign: "center" },
    sub: {
        fontSize: 14,
        color: COLORS.textMuted,
        textAlign: "center",
        marginTop: 4,
        marginBottom: 24
    },
    formWrap: { paddingHorizontal: 24 },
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
    forgotWrap: { alignSelf: "flex-end", marginBottom: 14, marginTop: -4 },
    forgotText: { color: COLORS.primary, fontSize: 13, fontWeight: "800" },
    loginBtn: {
        backgroundColor: COLORS.accent,
        height: 54,
        borderRadius: 27,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 4,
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
        marginTop: 22,
        alignSelf: "center",
        gap: 6
    },
    infoText: { color: COLORS.primary, fontSize: 12, fontWeight: "700" },
    footer: { flexDirection: "row", justifyContent: "center", marginTop: 22 },
    footerText: { color: COLORS.textMuted, fontSize: 14 },
    signUpText: { color: COLORS.primary, fontSize: 14, fontWeight: "800" },
    modalBg: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "center",
        padding: 22
    },
    modalCard: { backgroundColor: COLORS.background, borderRadius: 24, padding: 22 },
    modalTitle: { fontSize: 20, fontWeight: "900", color: COLORS.text },
    modalSub: { fontSize: 13, color: COLORS.textMuted, marginTop: 6, marginBottom: 16, lineHeight: 19 },
    modalBtns: { flexDirection: "row", gap: 10, marginTop: 6 },
    cancelBtn: {
        flex: 1,
        height: 46,
        borderRadius: 23,
        backgroundColor: "#E2E8F0",
        justifyContent: "center",
        alignItems: "center"
    },
    cancelText: { fontWeight: "700", color: COLORS.text },
    sendBtn: {
        flex: 1,
        height: 46,
        borderRadius: 23,
        backgroundColor: COLORS.accent,
        justifyContent: "center",
        alignItems: "center"
    },
    sendText: { fontWeight: "800", color: "#FFFFFF" }
})

export default LoginScreen