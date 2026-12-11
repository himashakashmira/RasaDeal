import React from "react"
import { View, Text, Image, TouchableOpacity, Modal, StyleSheet } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { COLORS } from "../constants/theme"

const QrTicketModal = ({ visible, ticket, onClose, onViewOrders, showOrdersBtn }: any) => {
    if (!ticket) return null

    const expired = ticket.expiresAt && Date.now() > ticket.expiresAt

    const qrText =
        `RasaDeal Pickup Ticket\n` +
        `Code: ${ticket.pickupCode}\n` +
        `Item: ${ticket.title}\n` +
        `Shop: ${ticket.shopName}\n` +
        `Qty: ${ticket.quantity || 1} Pack(s)\n` +
        `Pay at Shop: Rs. ${ticket.discountPrice}\n` +
        `Pickup: ${ticket.pickupTime}`

    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&color=143D22&data=${encodeURIComponent(
        qrText
    )}`

    return (
        <Modal visible={visible} animationType="fade" transparent>
            <View style={styles.overlay}>
                <View style={styles.card}>
                    <View style={[styles.iconCircle, expired && { backgroundColor: COLORS.danger }]}>
                        <Ionicons
                            name={expired ? "time-outline" : "checkmark"}
                            size={34}
                            color="#FFFFFF"
                        />
                    </View>

                    <Text style={styles.title}>
                        {showOrdersBtn ? "Reservation Successful!" : "Pickup QR Ticket"}
                    </Text>
                    <Text style={styles.sub}>
                        {expired
                            ? "This food deal has expired."
                            : "Scan this QR code or show the code at the shop."}
                    </Text>

                    <View style={styles.qrBox}>
                        <Text style={styles.codeText}>{ticket.pickupCode}</Text>
                        <Image source={{ uri: qrUrl }} style={styles.qrImg} resizeMode="contain" />
                    </View>

                    <View style={styles.infoBox}>
                        <Text style={styles.itemTitle} numberOfLines={1}>
                            {ticket.title}
                        </Text>
                        <Text style={styles.shopLine}>
                            {ticket.shopName} • {ticket.quantity || 1} Pack(s)
                        </Text>
                        <View style={styles.metaRow}>
                            <Text style={styles.timeText}>{ticket.pickupTime}</Text>
                            <Text style={styles.priceText}>Rs. {ticket.discountPrice}</Text>
                        </View>
                    </View>

                    {showOrdersBtn && (
                        <TouchableOpacity style={styles.ordersBtn} onPress={onViewOrders}>
                            <Text style={styles.ordersBtnText}>View My Reservations</Text>
                        </TouchableOpacity>
                    )}

                    <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
                        <Text style={styles.closeBtnText}>
                            {showOrdersBtn ? "Back to Home" : "Close"}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    )
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "rgba(15, 23, 42, 0.68)",
        justifyContent: "center",
        padding: 22
    },
    card: {
        backgroundColor: COLORS.background,
        borderRadius: 28,
        padding: 22,
        alignItems: "center"
    },
    iconCircle: {
        width: 62,
        height: 62,
        borderRadius: 31,
        backgroundColor: "#22C55E",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 10
    },
    title: {
        fontSize: 21,
        fontWeight: "900",
        color: COLORS.text,
        textAlign: "center"
    },
    sub: {
        fontSize: 12,
        color: COLORS.textMuted,
        textAlign: "center",
        marginTop: 4,
        marginBottom: 14
    },
    qrBox: {
        width: "100%",
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        borderWidth: 1.5,
        borderStyle: "dashed",
        borderColor: COLORS.border,
        paddingVertical: 14,
        alignItems: "center",
        marginBottom: 14
    },
    codeText: {
        fontSize: 22,
        fontWeight: "900",
        color: COLORS.primary,
        letterSpacing: 1.5,
        marginBottom: 10
    },
    qrImg: { width: 155, height: 155 },
    infoBox: {
        width: "100%",
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
        marginBottom: 16
    },
    itemTitle: { fontSize: 15, fontWeight: "800", color: COLORS.text },
    shopLine: { fontSize: 12, fontWeight: "700", color: COLORS.primary, marginTop: 2 },
    metaRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 8,
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: COLORS.border
    },
    timeText: { fontSize: 12, fontWeight: "700", color: COLORS.textMuted },
    priceText: { fontSize: 16, fontWeight: "900", color: COLORS.accent },
    ordersBtn: {
        width: "100%",
        backgroundColor: COLORS.primary,
        height: 48,
        borderRadius: 24,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 10
    },
    ordersBtnText: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },
    closeBtn: {
        width: "100%",
        backgroundColor: "#FFFFFF",
        height: 46,
        borderRadius: 23,
        borderWidth: 1,
        borderColor: COLORS.border,
        justifyContent: "center",
        alignItems: "center"
    },
    closeBtnText: { color: COLORS.text, fontSize: 14, fontWeight: "800" }
})

export default QrTicketModal