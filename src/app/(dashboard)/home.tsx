import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useAuthStore } from '../../store/useAuthStore';
import { COLORS } from '../../constants/theme';

export default function HomeScreen() {
    const { user, logout } = useAuthStore();

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Welcome, {user?.displayName || 'Food Saver'}!</Text>
            <Text style={styles.email}>{user?.email}</Text>

            <TouchableOpacity style={styles.btn} onPress={logout}>
                <Text style={styles.btnText}>Logout</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
    title: { fontSize: 22, fontWeight: '700', color: COLORS.text },
    email: { fontSize: 14, color: COLORS.textMuted, marginTop: 4, marginBottom: 24 },
    btn: { backgroundColor: COLORS.danger, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 10 },
    btnText: { color: '#fff', fontWeight: '700' },
});