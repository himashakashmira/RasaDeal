import React, { useState, useEffect } from "react"
import {
    View,
    Text,
    FlatList,
    Image,
    TouchableOpacity,
    TextInput,
    Modal,
    StyleSheet,
    Alert
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import { useAuthStore } from "../../store/useAuthStore"
import { useDealStore } from "../../store/useDealStore"
import { deleteDeal, updateDeal } from "../../services/dealService"
import { COLORS } from "../../constants/theme"

const ProfileScreen = () => {
    const router = useRouter()
    const { user, logout } = useAuthStore()
    const { deals, reservations, myShop, fetchDeals, fetchMyShop } = useDealStore()

    useEffect(() => {
        fetchMyShop()
    }, [user?.uid])

    // filter deals posted by logged user
    const myDeals = deals.filter((d: any) => d.userId === user?.uid)
    const totalPacksLeft = myDeals.reduce((sum: number, d: any) => sum + (Number(d.quantity) || 0), 0)

    const [editItem, setEditItem] = useState<any>(null)
    const [editTitle, setEditTitle] = useState("")
    const [editShop, setEditShop] = useState("")
    const [editPrice, setEditPrice] = useState("")
    const [editQty, setEditQty] = useState("")
    const [editTime, setEditTime] = useState("")

    const openEditModal = (item: any) => {
        setEditItem(item)
        setEditTitle(item.title)
        setEditShop(item.shopName)
        setEditPrice(String(item.discountPrice))
        setEditQty(String(item.quantity))
        setEditTime(item.pickupTime || "7:00 PM - 9:30 PM")
    }

    const handleUpdate = async () => {
        if (!editItem) return
        try {
            await updateDeal(
                editItem.id,
                editTitle,
                editShop,
                Number(editPrice),
                Number(editQty),
                editTime
            )
            setEditItem(null)
            fetchDeals()
            Alert.alert("Updated", "Deal updated successfully!")
        } catch (err) {
            console.error(err)
            Alert.alert("Error", "Could not update deal.")
        }
    }

    const handleDelete = (id: string) => {
        Alert.alert("Delete Deal", "Are you sure you want to delete this deal?", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Delete",
                style: "destructive",
                onPress: async () => {
                    try {
                        await deleteDeal(id)
                        fetchDeals()
                    } catch (err) {
                        console.error(err)
                    }
                }
            }
        ])
    }

    return (
        <View style={styles.container}>
            <View style={styles.greenHeader}>
                <View style={styles.profileRow}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>
                            {(user?.displayName || "U")[0].toUpperCase()}
                        </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.name}>{user?.displayName || "Food Saver"}</Text>
                        <Text style={styles.email}>{user?.email}</Text>
                        <View style={styles.roleBadge}>
                            <Text style={styles.roleText}>
                                {myShop ? `Shop Partner • ${myShop.shopName}` : "Food Saver"}
                            </Text>
                        </View>
                    </View>
                    <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
                        <Ionicons name="log-out-outline" size={20} color="#FFFFFF" />
                    </TouchableOpacity>
                </View>

                <View style={styles.statsRow}>
                    <View style={styles.statCard}>
                        <Ionicons name="fast-food-outline" size={18} color={COLORS.accent} />
                        <Text style={styles.statNum}>{myDeals.length}</Text>
                        <Text style={styles.statLabel}>My Deals</Text>
                    </View>

                    <View style={styles.statCard}>
                        <Ionicons name="cube-outline" size={18} color={COLORS.primary} />
                        <Text style={styles.statNum}>{totalPacksLeft}</Text>
                        <Text style={styles.statLabel}>Packs Left</Text>
                    </View>

                    <View style={styles.statCard}>
                        <Ionicons name="receipt-outline" size={18} color={COLORS.accent} />
                        <Text style={styles.statNum}>{reservations.length}</Text>
                        <Text style={styles.statLabel}>Reserved</Text>
                    </View>
                </View>
            </View>

            <View style={styles.secRow}>
                <Text style={styles.secTitle}>My Posted Deals ({myDeals.length})</Text>
                <TouchableOpacity onPress={() => router.push("/add")}>
                    <Text style={styles.addLink}>+ Add New</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={myDeals}
                keyExtractor={(item: any) => item.id}
                contentContainerStyle={styles.list}
                ListEmptyComponent={
                    <View style={styles.emptyBox}>
                        <Ionicons name="storefront-outline" size={50} color={COLORS.textMuted} />
                        <Text style={styles.emptyTitle}>
                            {myShop ? "No Posted Deals Yet" : "Want to Sell Surplus Food?"}
                        </Text>
                        <Text style={styles.emptySub}>
                            {myShop
                                ? "Tap below to add your first food pack."
                                : "Register your bakery or restaurant in seconds."}
                        </Text>
                        <TouchableOpacity
                            style={styles.partnerBtn}
                            onPress={() => router.push("/add")}
                        >
                            <Text style={styles.partnerBtnText}>
                                {myShop ? "Add New Deal" : "Register Your Shop"}
                            </Text>
                        </TouchableOpacity>
                    </View>
                }
                renderItem={({ item }: any) => (
                    <View style={styles.card}>
                        <Image source={{ uri: item.imageUrl }} style={styles.img} />
                        <View style={styles.info}>
                            <Text style={styles.shop}>{item.shopName}</Text>
                            <Text style={styles.title} numberOfLines={1}>
                                {item.title}
                            </Text>
                            <Text style={styles.meta}>
                                Rs. {item.discountPrice} • {item.quantity} Left
                            </Text>

                            <View style={styles.btnRow}>
                                <TouchableOpacity
                                    style={styles.editBtn}
                                    onPress={() => openEditModal(item)}
                                >
                                    <Ionicons name="create-outline" size={16} color={COLORS.primary} />
                                    <Text style={styles.editText}>Edit</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={styles.delBtn}
                                    onPress={() => handleDelete(item.id)}
                                >
                                    <Ionicons name="trash-outline" size={16} color={COLORS.danger} />
                                    <Text style={styles.delText}>Delete</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                )}
            />

            <Modal visible={!!editItem} transparent animationType="slide">
                <View style={styles.modalBg}>
                    <View style={styles.modalCard}>
                        <Text style={styles.modalTitle}>Edit Food Deal</Text>

                        <Text style={styles.label}>Title</Text>
                        <TextInput
                            style={styles.input}
                            value={editTitle}
                            onChangeText={setEditTitle}
                        />

                        <Text style={styles.label}>Shop Name</Text>
                        <TextInput
                            style={styles.input}
                            value={editShop}
                            onChangeText={setEditShop}
                        />

                        <Text style={styles.label}>Discount Price (Rs)</Text>
                        <TextInput
                            style={styles.input}
                            keyboardType="numeric"
                            value={editPrice}
                            onChangeText={setEditPrice}
                        />

                        <Text style={styles.label}>Quantity Left</Text>
                        <TextInput
                            style={styles.input}
                            keyboardType="numeric"
                            value={editQty}
                            onChangeText={setEditQty}
                        />

                        <Text style={styles.label}>Pickup Time</Text>
                        <TextInput
                            style={styles.input}
                            value={editTime}
                            onChangeText={setEditTime}
                        />

                        <View style={styles.modalBtns}>
                            <TouchableOpacity
                                style={styles.cancelModalBtn}
                                onPress={() => setEditItem(null)}
                            >
                                <Text style={styles.cancelModalText}>Cancel</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.saveModalBtn} onPress={handleUpdate}>
                                <Text style={styles.saveModalText}>Save Changes</Text>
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
    greenHeader: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: 18,
        paddingTop: 18,
        paddingBottom: 20,
        borderBottomLeftRadius: 26,
        borderBottomRightRadius: 26
    },
    profileRow: { flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 18 },
    avatar: {
        width: 54,
        height: 54,
        borderRadius: 27,
        backgroundColor: COLORS.accent,
        justifyContent: "center",
        alignItems: "center"
    },
    avatarText: { color: "#FFFFFF", fontSize: 22, fontWeight: "900" },
    name: { fontSize: 18, fontWeight: "800", color: "#FFFFFF" },
    email: { fontSize: 12, color: "#CBD5E1", marginTop: 1 },
    roleBadge: {
        backgroundColor: "rgba(255,255,255,0.16)",
        alignSelf: "flex-start",
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 10,
        marginTop: 6
    },
    roleText: { color: "#A7F3D0", fontSize: 11, fontWeight: "800" },
    logoutBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: "rgba(239, 68, 68, 0.85)",
        justifyContent: "center",
        alignItems: "center"
    },
    statsRow: { flexDirection: "row", gap: 10 },
    statCard: {
        flex: 1,
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        paddingVertical: 12,
        alignItems: "center"
    },
    statNum: { fontSize: 18, fontWeight: "900", color: COLORS.text, marginTop: 4 },
    statLabel: { fontSize: 11, fontWeight: "700", color: COLORS.textMuted },
    secRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 18,
        paddingTop: 18,
        paddingBottom: 8
    },
    secTitle: { fontSize: 18, fontWeight: "900", color: COLORS.text },
    addLink: { fontSize: 13, fontWeight: "800", color: COLORS.accent },
    list: { paddingHorizontal: 16, paddingBottom: 24 },
    card: {
        flexDirection: "row",
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        padding: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
        gap: 12
    },
    img: { width: 88, height: 88, borderRadius: 14 },
    info: { flex: 1, justifyContent: "space-between" },
    shop: { fontSize: 12, fontWeight: "800", color: COLORS.primary },
    title: { fontSize: 15, fontWeight: "800", color: COLORS.text },
    meta: { fontSize: 13, fontWeight: "700", color: COLORS.accent },
    btnRow: { flexDirection: "row", gap: 8, marginTop: 6 },
    editBtn: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: COLORS.successLight,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 10,
        gap: 4
    },
    editText: { color: COLORS.primary, fontWeight: "800", fontSize: 12 },
    delBtn: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FEE2E2",
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 10,
        gap: 4
    },
    delText: { color: COLORS.danger, fontWeight: "800", fontSize: 12 },
    emptyBox: { alignItems: "center", paddingVertical: 44, paddingHorizontal: 24 },
    emptyTitle: { fontSize: 17, fontWeight: "800", color: COLORS.text, marginTop: 10 },
    emptySub: { fontSize: 13, color: COLORS.textMuted, marginTop: 4, textAlign: "center" },
    partnerBtn: {
        backgroundColor: COLORS.accent,
        paddingHorizontal: 22,
        paddingVertical: 12,
        borderRadius: 24,
        marginTop: 16
    },
    partnerBtnText: { color: "#FFFFFF", fontWeight: "800", fontSize: 14 },
    modalBg: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "center",
        padding: 20
    },
    modalCard: { backgroundColor: "#FFFFFF", borderRadius: 22, padding: 20 },
    modalTitle: { fontSize: 20, fontWeight: "900", color: COLORS.text, marginBottom: 14 },
    label: { fontSize: 13, fontWeight: "700", color: COLORS.text, marginBottom: 4 },
    input: {
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 12,
        padding: 10,
        marginBottom: 12,
        fontSize: 14
    },
    modalBtns: { flexDirection: "row", gap: 10, marginTop: 8 },
    cancelModalBtn: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 14,
        backgroundColor: "#F1F5F9",
        alignItems: "center"
    },
    cancelModalText: { fontWeight: "700", color: COLORS.textMuted },
    saveModalBtn: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 14,
        backgroundColor: COLORS.accent,
        alignItems: "center"
    },
    saveModalText: { fontWeight: "800", color: "#FFFFFF" }
})

export default ProfileScreen