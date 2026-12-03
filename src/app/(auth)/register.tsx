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
    Alert
} from "react-native"
import { Link } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated"
import { useAuthStore } from "../../store/useAuthStore"
import { COLORS } from "../../constants/theme"

const RegisterScreen = () => {
    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")

    const { register, isLoading, error, clearError } = useAuthStore()

    // check inputs and register
    const handleRegister = async () => {
        if (!name.trim() || !email.trim() || !password) {
            Alert.alert("Missing Info", "Please fill all fields.")
            return
        }
        if (password !== confirmPassword) {
            Alert.alert("Password Mismatch", "Passwords do not match.")
            return
        }
        await register(name, email, password)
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
                    <Animated.View entering={FadeInDown.duration(500)} style={styles.topHeader}>
                        <View style={styles.badge}>
                            <Ionicons name="sparkles" size={14} color={COLORS.accent} />
                            <Text style={styles.badgeText}>Join RasaDeal Community</Text>
                        </View>
                        <Text style={styles.brand}>Create Account</Text>
                        <Text style={styles.headerSub}>
                            Grab surplus food deals or share extra meals from your shop
                        </Text>
                    </Animated.View>

                    <Animated.View entering={FadeInUp.duration(550).delay(100)} style={styles.card}>
                        {error && (
                            <View style={styles.errorBox}>
                                <Ionicons name="alert-circle" size={18} color={COLORS.danger} />
                                <Text style={styles.errorText}>{error}</Text>
                            </View>
                        )}

                        <Text style={styles.label}>Full Name</Text>
                        <View style={styles.inputBox}>
                            <Ionicons name="person-outline" size={20} color={COLORS.textMuted} />
                            <TextInput
                                style={styles.input}
                                placeholder="Himasha Kashmira"
                                placeholderTextColor={COLORS.textMuted}
                                value={name}
                                onChangeText={(t) => {
                                    if (error) clearError()
                                    setName(t)
                                }}
                            />
                        </View>

                        <Text style={styles.label}>Email Address</Text>
                        <View style={styles.inputBox}>
                            <Ionicons name="mail-outline" size={20} color={COLORS.textMuted} />
                            <TextInput
                                style={styles.input}
                                placeholder="you@example.com"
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

                        <Text style={styles.label}>Password</Text>
                        <View style={styles.inputBox}>
                            <Ionicons name="lock-closed-outline" size={20} color={COLORS.textMuted} />
                            <TextInput
                                style={styles.input}
                                placeholder="Minimum 6 characters"
                                placeholderTextColor={COLORS.textMuted}
                                secureTextEntry
                                value={password}
                                onChangeText={(t) => {
                                    if (error) clearError()
                                    setPassword(t)
                                }}
                            />
                        </View>

                        <Text style={styles.label}>Confirm Password</Text>
                        <View style={styles.inputBox}>
                            <Ionicons name="shield-checkmark-outline" size={20} color={COLORS.textMuted} />
                            <TextInput
                                style={styles.input}
                                placeholder="Re-enter password"
                                placeholderTextColor={COLORS.textMuted}
                                secureTextEntry
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                            />
                        </View>

                        <TouchableOpacity
                            style={[styles.btn, isLoading && styles.btnDisabled]}
                            onPress={handleRegister}
                            disabled={isLoading}
                            activeOpacity={0.85}
                        >
                            {isLoading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.btnText}>Create Free Account</Text>
                            )}
                        </TouchableOpacity>

                        <View style={styles.footer}>
                            <Text style={styles.footerText}>Already have an account? </Text>
                            <Link href="/login" asChild>
                                <TouchableOpacity onPress={clearError}>
                                    <Text style={styles.link}>Login</Text>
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
    container: { flex: 1, backgroundColor: COLORS.primary },
    flex: { flex: 1 },
    scroll: { flexGrow: 1, justifyContent: "space-between", paddingTop: 28 },
    topHeader: { paddingHorizontal: 24, paddingBottom: 24 },
    badge: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        backgroundColor: "rgba(255,255,255,0.14)",
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        marginBottom: 12,
        gap: 6
    },
    badgeText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },
    brand: { fontSize: 28, fontWeight: "900", color: "#FFFFFF" },
    headerSub: { fontSize: 13, color: "#CBD5E1", marginTop: 6, lineHeight: 19 },
    card: {
        flex: 1,
        backgroundColor: COLORS.background,
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        paddingHorizontal: 24,
        paddingTop: 26,
        paddingBottom: 34
    },
    errorBox: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FEE2E2",
        padding: 12,
        borderRadius: 12,
        marginBottom: 14,
        gap: 8
    },
    errorText: { color: COLORS.danger, fontSize: 13, fontWeight: "500", flex: 1 },
    label: { fontSize: 13, fontWeight: "700", color: COLORS.text, marginBottom: 6 },
    inputBox: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 14,
        paddingHorizontal: 14,
        marginBottom: 14,
        height: 50,
        gap: 10
    },
    input: { flex: 1, fontSize: 15, color: COLORS.text },
    btn: {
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
    btnText: { color: "#FFFFFF", fontSize: 16, fontWeight: "800" },
    footer: { flexDirection: "row", justifyContent: "center", marginTop: 20 },
    footerText: { color: COLORS.textMuted, fontSize: 14 },
    link: { color: COLORS.primary, fontSize: 14, fontWeight: "800" }
})

export default RegisterScreen