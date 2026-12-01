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
    Alert,
    ImageBackground,
} from 'react-native';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useAuthStore } from '../../store/useAuthStore';
import { COLORS } from '../../constants/theme';

const BG_IMAGE =
    'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=387&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D';

export default function RegisterScreen() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const { register, isLoading, error, clearError } = useAuthStore();

    // check inputs and register
    const handleRegister = async () => {
        if (!name.trim() || !email.trim() || !password) {
            Alert.alert('Missing Info', 'Please fill all fields.');
            return;
        }
        if (password !== confirmPassword) {
            Alert.alert('Password Mismatch', 'Passwords do not match.');
            return;
        }
        await register(name, email, password);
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
                            <Text style={styles.brand}>Join RasaDeal</Text>
                            <Text style={styles.headerSub}>
                                Grab surplus food deals or share extra meals from your shop
                            </Text>
                        </Animated.View>

                        <Animated.View entering={FadeInUp.duration(650).delay(120)} style={styles.card}>
                            <Text style={styles.cardTitle}>Create Account</Text>
                            <Text style={styles.cardSub}>Takes less than a minute to get started</Text>

                            {error && (
                                <View style={styles.errorBox}>
                                    <Ionicons name="alert-circle" size={18} color={COLORS.danger} />
                                    <Text style={styles.errorText}>{error}</Text>
                                </View>
                            )}

                            <Text style={styles.label}>Full Name</Text>
                            <View style={styles.inputRow}>
                                <Ionicons name="person-outline" size={20} color={COLORS.textMuted} />
                                <TextInput
                                    style={styles.inputField}
                                    placeholder="Himasha Kashmira"
                                    placeholderTextColor={COLORS.textMuted}
                                    value={name}
                                    onChangeText={(t) => {
                                        if (error) clearError();
                                        setName(t);
                                    }}
                                />
                            </View>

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
                                    onChangeText={(t) => {
                                        if (error) clearError();
                                        setEmail(t);
                                    }}
                                />
                            </View>

                            <Text style={styles.label}>Password</Text>
                            <View style={styles.inputRow}>
                                <Ionicons name="lock-closed-outline" size={20} color={COLORS.textMuted} />
                                <TextInput
                                    style={styles.inputField}
                                    placeholder="Minimum 6 characters"
                                    placeholderTextColor={COLORS.textMuted}
                                    secureTextEntry
                                    value={password}
                                    onChangeText={(t) => {
                                        if (error) clearError();
                                        setPassword(t);
                                    }}
                                />
                            </View>

                            <Text style={styles.label}>Confirm Password</Text>
                            <View style={styles.inputRow}>
                                <Ionicons name="shield-checkmark-outline" size={20} color={COLORS.textMuted} />
                                <TextInput
                                    style={styles.inputField}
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
                                    <View style={styles.btnInner}>
                                        <Text style={styles.btnText}>Create Free Account</Text>
                                        <Ionicons name="checkmark-circle-outline" size={20} color="#fff" />
                                    </View>
                                )}
                            </TouchableOpacity>

                            <View style={styles.footer}>
                                <Text style={styles.footerText}>Already have an account? </Text>
                                <Link href="/login" asChild>
                                    <TouchableOpacity onPress={clearError}>
                                        <Text style={styles.link}>Sign In</Text>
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
    overlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.72)' },
    flex: { flex: 1 },
    scroll: { flexGrow: 1, justifyContent: 'space-between', paddingTop: 32 },
    header: { alignItems: 'center', paddingHorizontal: 28, marginBottom: 20 },
    brand: { fontSize: 30, fontWeight: '800', color: '#FFFFFF' },
    headerSub: {
        fontSize: 14,
        color: '#E2E8F0',
        textAlign: 'center',
        marginTop: 6,
        lineHeight: 20,
    },
    card: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        paddingHorizontal: 24,
        paddingTop: 26,
        paddingBottom: 34,
    },
    cardTitle: { fontSize: 22, fontWeight: '800', color: COLORS.text },
    cardSub: { fontSize: 13, color: COLORS.textMuted, marginTop: 3, marginBottom: 18 },
    errorBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FEE2E2',
        padding: 12,
        borderRadius: 12,
        marginBottom: 14,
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
        marginBottom: 14,
        gap: 10,
    },
    inputField: { flex: 1, paddingVertical: 12, fontSize: 15, color: COLORS.text },
    btn: {
        backgroundColor: COLORS.primary,
        paddingVertical: 15,
        borderRadius: 14,
        alignItems: 'center',
        marginTop: 6,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    btnDisabled: { opacity: 0.7 },
    btnInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
    footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
    footerText: { color: COLORS.textMuted, fontSize: 14 },
    link: { color: COLORS.primary, fontSize: 14, fontWeight: '800' },
});