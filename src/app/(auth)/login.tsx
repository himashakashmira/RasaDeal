import { useState } from 'react';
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
    ImageBackground,
} from 'react-native';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useAuthStore } from '../../store/useAuthStore';
import { COLORS } from '../../constants/theme';

const BG_IMAGE =
    'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=481&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D';

export default function LoginScreen() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPass, setShowPass] = useState(false);

    const { login, isLoading, error, clearError } = useAuthStore();

    // handle user login
    const handleLogin = async () => {
        if (!email.trim() || !password) return;
        await login(email, password);
    };

    return (
        <ImageBackground source={{ uri: BG_IMAGE }} style={styles.bg} resizeMode="cover">
            <View style={styles.overlay}>
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.flex}
                >
                    <ScrollView
                        contentContainerStyle={styles.scroll}
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                    >
                        <Animated.View entering={FadeInDown.duration(600)} style={styles.header}>
                            <View style={styles.logoBox}>
                                <Ionicons name="fast-food" size={38} color="#fff" />
                            </View>
                            <Text style={styles.brand}>RasaDeal</Text>
                            <View style={styles.badge}>
                                <Ionicons name="sparkles" size={14} color="#FDE047" />
                                <Text style={styles.badgeText}>Save Fresh Food • Up to 60% OFF</Text>
                            </View>
                        </Animated.View>

                        <Animated.View entering={FadeInUp.duration(650).delay(120)} style={styles.card}>
                            <Text style={styles.cardTitle}>Welcome Back 👋</Text>
                            <Text style={styles.cardSub}>Sign in to rescue delicious meals near you</Text>

                            {error && (
                                <View style={styles.errorBox}>
                                    <Ionicons name="alert-circle" size={18} color={COLORS.danger} />
                                    <Text style={styles.errorText}>{error}</Text>
                                </View>
                            )}

                            <Text style={styles.label}>Email Address</Text>
                            <View style={styles.inputRow}>
                                <Ionicons name="mail-outline" size={20} color={COLORS.textMuted} />
                                <TextInput
                                    style={styles.inputField}
                                    placeholder="you@example.com"
                                    placeholderTextColor={COLORS.textMuted}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    value={email}
                                    onChangeText={(text) => {
                                        if (error) clearError();
                                        setEmail(text);
                                    }}
                                />
                            </View>

                            <Text style={styles.label}>Password</Text>
                            <View style={styles.inputRow}>
                                <Ionicons name="lock-closed-outline" size={20} color={COLORS.textMuted} />
                                <TextInput
                                    style={styles.inputField}
                                    placeholder="Enter your password"
                                    placeholderTextColor={COLORS.textMuted}
                                    secureTextEntry={!showPass}
                                    value={password}
                                    onChangeText={(text) => {
                                        if (error) clearError();
                                        setPassword(text);
                                    }}
                                />
                                <TouchableOpacity onPress={() => setShowPass(!showPass)}>
                                    <Ionicons
                                        name={showPass ? 'eye-off-outline' : 'eye-outline'}
                                        size={21}
                                        color={COLORS.textMuted}
                                    />
                                </TouchableOpacity>
                            </View>

                            <TouchableOpacity
                                style={[styles.btn, isLoading && styles.btnDisabled]}
                                onPress={handleLogin}
                                disabled={isLoading}
                                activeOpacity={0.85}
                            >
                                {isLoading ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <View style={styles.btnInner}>
                                        <Text style={styles.btnText}>Sign In</Text>
                                        <Ionicons name="arrow-forward" size={19} color="#fff" />
                                    </View>
                                )}
                            </TouchableOpacity>

                            <View style={styles.footer}>
                                <Text style={styles.footerText}>New to RasaDeal? </Text>
                                <Link href="/register" asChild>
                                    <TouchableOpacity onPress={clearError}>
                                        <Text style={styles.link}>Create Account</Text>
                                    </TouchableOpacity>
                                </Link>
                            </View>
                        </Animated.View>
                    </ScrollView>
                </KeyboardAvoidingView>
            </View>
        </ImageBackground>
    );
}

const styles = StyleSheet.create({
    bg: { flex: 1 },
    overlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.68)' },
    flex: { flex: 1 },
    scroll: { flexGrow: 1, justifyContent: 'space-between', paddingTop: 40 },
    header: { alignItems: 'center', paddingHorizontal: 24, marginBottom: 24 },
    logoBox: {
        width: 74,
        height: 74,
        borderRadius: 24,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.3)',
    },
    brand: { fontSize: 34, fontWeight: '800', color: '#FFFFFF', letterSpacing: 0.5 },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.16)',
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 20,
        marginTop: 8,
        gap: 6,
    },
    badgeText: { color: '#F8FAFC', fontSize: 13, fontWeight: '600' },
    card: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        paddingHorizontal: 24,
        paddingTop: 28,
        paddingBottom: 36,
    },
    cardTitle: { fontSize: 24, fontWeight: '800', color: COLORS.text },
    cardSub: { fontSize: 14, color: COLORS.textMuted, marginTop: 4, marginBottom: 20 },
    errorBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FEE2E2',
        padding: 12,
        borderRadius: 12,
        marginBottom: 16,
        gap: 8,
    },
    errorText: { color: COLORS.danger, fontSize: 13, fontWeight: '500', flex: 1 },
    label: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginBottom: 6 },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 14,
        paddingHorizontal: 14,
        marginBottom: 16,
        gap: 10,
    },
    inputField: { flex: 1, paddingVertical: 13, fontSize: 15, color: COLORS.text },
    btn: {
        backgroundColor: COLORS.primary,
        paddingVertical: 15,
        borderRadius: 14,
        alignItems: 'center',
        marginTop: 8,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    btnDisabled: { opacity: 0.7 },
    btnInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
    footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 22 },
    footerText: { color: COLORS.textMuted, fontSize: 14 },
    link: { color: COLORS.primary, fontSize: 14, fontWeight: '800' },
});