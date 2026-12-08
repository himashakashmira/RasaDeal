import React, { useEffect, useState } from "react"
import {
    View,
    Text,
    FlatList,
    Image,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ActivityIndicator
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import Animated, { FadeInUp } from "react-native-reanimated"
import { useDealStore } from "../../store/useDealStore"
import { deleteReservation } from "../../services/dealService"
import { COLORS } from "../../constants/theme"
import { sendNotify } from "../../services/notifyService"

const OrdersScreen = () => {
    const { reservations, loading, fetchReservations, fetchDeals } = useDealStore()
    const [refreshing, setRefreshing] = useState(false)

    useEffect(() => {
        fetchReservations()
    }, [])

    const handleRefresh = async () => {
        setRefreshing(true)
        await fetchReservations()
        setRefreshing(false)
    }

    const handleCancel = (id: string) => {
        Alert.alert("Cancel Reservation", "Do you want to cancel this pickup?", [
            { text: "No", style: "cancel" },
            {
                text: "Yes, Cancel",
                style: "destructive",
                onPress: async () => {
                    try {
                        await deleteReservation(id)
                        fetchReservations()
                    } catch (err) {
                        console.error(err)
                    }
                }
            }
        ])
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>My Reservations 🎟️</Text>
                <Text style={styles.sub}>Show your pickup code at the shop counter</Text>
            </View>

            {loading && reservations.length === 0 ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                </View>
            ) : (
                <FlatList
                    data={reservations}
                    keyExtractor={(item: any) => item.id}
                    contentContainerStyle={styles.list}
                    refreshing={refreshing}
                    onRefresh={handleRefresh}
                    ListEmptyComponent={
                        <View style={styles.emptyBox}>
                            <Ionicons name="receipt-outline" size={52} color={COLORS.textMuted} />
                            <Text style={styles.emptyTitle}>No Reserved Packs Yet</Text>
                            <Text style={styles.emptySub}>
                                Browse deals on Home and reserve a food pack to get your pickup ticket.
                            </Text>
                        </View>
                    }
                    renderItem={({ item, index }: any) => {
                        const expired = item.expiresAt && Date.now() > item.expiresAt

                        return (
                            <Animated.View
                                entering={FadeInUp.duration(400).delay(index * 70)}
                                style={styles.card}
                            >
                                <View style={styles.topRow}>
                                    <Image source={{ uri: item.imageUrl }} style={styles.img} />
                                    <View style={styles.info}>
                                        <View style={styles.shopStatusRow}>
                                            <Text style={styles.shop}>{item.shopName}</Text>
                                            <View
                                                style={[
                                                    styles.statusBadge,
                                                    expired ? styles.expiredBg : styles.activeBg
                                                ]}
                                            >
                                                <Text
                                                    style={[
                                                        styles.statusText,
                                                        expired
                                                            ? styles.expiredText
                                                            : styles.activeText
                                                    ]}
                                                >
                                                    {expired ? "EXPIRED" : "ACTIVE"}
                                                </Text>
                                            </View>
                                        </View>

                                        <Text style={styles.dealTitle} numberOfLines={1}>
                                            {item.title}
                                        </Text>
                                        <Text style={styles.time}>
                                            {item.quantity || 1} pack • {item.pickupTime}
                                        </Text>
                                        <Text style={styles.price}>
                                            Pay at Shop: Rs. {item.discountPrice}
                                        </Text>
                                    </View>
                                </View>

                                <View style={styles.ticketRow}>
                                    <View style={styles.codeBox}>
                                        <Ionicons name="qr-code-outline" size={20} color={COLORS.primary} />
                                        <View>
                                            <Text style={styles.codeLabel}>PICKUP CODE</Text>
                                            <Text style={styles.codeValue}>{item.pickupCode}</Text>
                                        </View>
                                    </View>

                                    <TouchableOpacity
                                        style={styles.cancelBtn}
                                        onPress={() => handleCancel(item)}
                                    >
                                        <Ionicons name="trash-outline" size={16} color={COLORS.danger} />
                                        <Text style={styles.cancelText}>Cancel</Text>
                                    </TouchableOpacity>
                                </View>
                            </Animated.View>
                        )
                    }}
                />
            )}
        </View>
    )
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    header: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: 20,
        paddingTop: 18,
        paddingBottom: 20,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24
    },
    title: { fontSize: 23, fontWeight: "900", color: "#FFFFFF" },
    sub: { fontSize: 13, color: "#CBD5E1", marginTop: 4 },
    center: { flex: 1, justifyContent: "center", alignItems: "center" },
    list: { padding: 16 },
    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        padding: 14,
        marginBottom: 14,
        borderWidth: 1,
        borderColor: COLORS.border
    },
    topRow: { flexDirection: "row", gap: 12 },
    img: { width: 80, height: 80, borderRadius: 14 },
    info: { flex: 1, justifyContent: "center" },
    shopStatusRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
    shop: { fontSize: 12, fontWeight: "800", color: COLORS.primary },
    statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
    activeBg: { backgroundColor: COLORS.successLight },
    expiredBg: { backgroundColor: "#FEE2E2" },
    statusText: { fontSize: 10, fontWeight: "900" },
    activeText: { color: COLORS.primary },
    expiredText: { color: COLORS.danger },
    dealTitle: { fontSize: 16, fontWeight: "800", color: COLORS.text, marginTop: 2 },
    time: { fontSize: 12, color: COLORS.accent, fontWeight: "700", marginTop: 3 },
    price: { fontSize: 14, fontWeight: "900", color: COLORS.text, marginTop: 4 },
    ticketRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: COLORS.border
    },
    codeBox: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: COLORS.successLight,
        paddingHorizontal: 14,
        paddingVertical: 7,
        borderRadius: 12,
        gap: 10
    },
    codeLabel: { fontSize: 10, fontWeight: "700", color: COLORS.primaryDark },
    codeValue: { fontSize: 16, fontWeight: "900", color: COLORS.primary, letterSpacing: 1 },
    cancelBtn: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FEE2E2",
        paddingHorizontal: 12,
        paddingVertical: 9,
        borderRadius: 12,
        gap: 5
    },
    cancelText: { color: COLORS.danger, fontWeight: "800", fontSize: 13 },
    emptyBox: { alignItems: "center", paddingVertical: 60, paddingHorizontal: 24 },
    emptyTitle: { fontSize: 18, fontWeight: "800", color: COLORS.text, marginTop: 12 },
    emptySub: { fontSize: 13, color: COLORS.textMuted, textAlign: "center", marginTop: 6 }
})

export default OrdersScreen