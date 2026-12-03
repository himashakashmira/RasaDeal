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
    Alert,
    Image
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
                        <Image
                            source={require("../../../assets/images/logo1.png")}
                            style={styles.logoImg}
                            resizeMode="contain"
                        />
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
                                placeholder="Enter your full Name"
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
    container: { flex: 1, backgroundColor: COLORS.background },
    flex: { flex: 1 },
    scroll: { flexGrow: 1, justifyContent: "center", paddingVertical: 20 },
    topHeader: { alignItems: "center", paddingHorizontal: 24, marginBottom: 16 },
    logoImg: {
        width: 240,
        height: 165,
        marginVertical: 0
    },
    brand: { fontSize: 26, fontWeight: "800", color: COLORS.text },
    headerSub: {
        fontSize: 13,
        color: COLORS.textMuted,
        textAlign: "center",
        marginTop: 4,
        lineHeight: 19
    },
    card: { paddingHorizontal: 24 },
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
        borderRadius: 16,
        paddingHorizontal: 14,
        marginBottom: 12,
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
    footer: { flexDirection: "row", justifyContent: "center", marginTop: 18 },
    footerText: { color: COLORS.textMuted, fontSize: 14 },
    link: { color: COLORS.primary, fontSize: 14, fontWeight: "800" }
})

export default RegisterScreen