import React, { useState } from "react"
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
import { useAuthStore } from "../../store/useAuthStore"
import { useDealStore } from "../../store/useDealStore"
import { deleteDeal, updateDeal } from "../../services/dealService"
import { COLORS } from "../../constants/theme"

const ProfileScreen = () => {
    const { user, logout } = useAuthStore()
    const { deals, fetchDeals } = useDealStore()

    // filter deals posted by logged user
    const myDeals = deals.filter((d: any) => d.userId === user?.uid)

    const [editItem, setEditItem] = useState<any>(null)
    const [editTitle, setEditTitle] = useState("")
    const [editShop, setEditShop] = useState("")
    const [editPrice, setEditPrice] = useState("")
    const [editQty, setEditQty] = useState("")

    const openEditModal = (item: any) => {
        setEditItem(item)
        setEditTitle(item.title)
        setEditShop(item.shopName)
        setEditPrice(String(item.discountPrice))
        setEditQty(String(item.quantity))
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
                editItem.pickupTime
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
            <View style={styles.profileCard}>
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                        {(user?.displayName || "U")[0].toUpperCase()}
                    </Text>
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{user?.displayName || "Food Saver"}</Text>
                    <Text style={styles.email}>{user?.email}</Text>
                </View>
                <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
                    <Ionicons name="log-out-outline" size={20} color={COLORS.danger} />
                </TouchableOpacity>
            </View>

            <Text style={styles.secTitle}>My Posted Deals ({myDeals.length})</Text>

            <FlatList
                data={myDeals}
                keyExtractor={(item: any) => item.id}
                contentContainerStyle={styles.list}
                ListEmptyComponent={
                    <View style={styles.emptyBox}>
                        <Ionicons name="storefront-outline" size={48} color={COLORS.textMuted} />
                        <Text style={styles.emptyTitle}>You haven&apos;t posted any deals</Text>
                        <Text style={styles.emptySub}>
                            Use the Post Deal tab to add surplus food packs.
                        </Text>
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
    profileCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        padding: 18,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
        gap: 14
    },
    avatar: {
        width: 52,
        height: 52,
        borderRadius: 26,
        backgroundColor: COLORS.primary,
        justifyContent: "center",
        alignItems: "center"
    },
    avatarText: { color: "#FFFFFF", fontSize: 22, fontWeight: "800" },
    name: { fontSize: 18, fontWeight: "800", color: COLORS.text },
    email: { fontSize: 13, color: COLORS.textMuted },
    logoutBtn: {
        width: 42,
        height: 42,
        borderRadius: 12,
        backgroundColor: "#FEE2E2",
        justifyContent: "center",
        alignItems: "center"
    },
    secTitle: { fontSize: 18, fontWeight: "800", color: COLORS.text, paddingHorizontal: 18, paddingTop: 16 },
    list: { padding: 16 },
    card: {
        flexDirection: "row",
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
        gap: 12
    },
    img: { width: 88, height: 88, borderRadius: 12 },
    info: { flex: 1, justifyContent: "space-between" },
    shop: { fontSize: 12, fontWeight: "700", color: COLORS.primary },
    title: { fontSize: 15, fontWeight: "800", color: COLORS.text },
    meta: { fontSize: 13, fontWeight: "700", color: COLORS.textMuted },
    btnRow: { flexDirection: "row", gap: 8, marginTop: 6 },
    editBtn: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: COLORS.successLight,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        gap: 4
    },
    editText: { color: COLORS.primary, fontWeight: "700", fontSize: 12 },
    delBtn: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FEE2E2",
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        gap: 4
    },
    delText: { color: COLORS.danger, fontWeight: "700", fontSize: 12 },
    emptyBox: { alignItems: "center", paddingVertical: 50 },
    emptyTitle: { fontSize: 16, fontWeight: "700", color: COLORS.text, marginTop: 10 },
    emptySub: { fontSize: 13, color: COLORS.textMuted, marginTop: 4 },
    modalBg: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "center",
        padding: 20
    },
    modalCard: { backgroundColor: "#FFFFFF", borderRadius: 20, padding: 20 },
    modalTitle: { fontSize: 20, fontWeight: "800", color: COLORS.text, marginBottom: 14 },
    label: { fontSize: 13, fontWeight: "700", color: COLORS.text, marginBottom: 4 },
    input: {
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 10,
        padding: 10,
        marginBottom: 12,
        fontSize: 14
    },
    modalBtns: { flexDirection: "row", gap: 10, marginTop: 8 },
    cancelModalBtn: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 10,
        backgroundColor: "#F1F5F9",
        alignItems: "center"
    },
    cancelModalText: { fontWeight: "700", color: COLORS.textMuted },
    saveModalBtn: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 10,
        backgroundColor: COLORS.primary,
        alignItems: "center"
    },
    saveModalText: { fontWeight: "700", color: "#FFFFFF" }
})

export default ProfileScreen