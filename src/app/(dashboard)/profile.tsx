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
    Alert,
    ScrollView,
    ActivityIndicator
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import { useAuthStore } from "../../store/useAuthStore"
import { useDealStore } from "../../store/useDealStore"
import { deleteDeal, updateDeal, saveShop } from "../../services/dealService"
import { getUserProfile, saveUserProfile } from "../../services/authService"
import { auth } from "../../config/firebase"
import { COLORS } from "../../constants/theme"
import { sendNotify } from "../../services/notifyService"

const ProfileScreen = () => {
    const router = useRouter()
    const { user, setUser, resetPassword, logout } = useAuthStore()
    const { deals, reservations, myShop, fetchDeals, fetchMyShop } = useDealStore()

    const [userPhone, setUserPhone] = useState("")

    // settings modal states
    const [showSettings, setShowSettings] = useState(false)
    const [setName, setSetName] = useState("")
    const [setPhone, setSetPhone] = useState("")
    const [setShopName, setSetShopName] = useState("")
    const [setShopCity, setSetShopCity] = useState("")
    const [savingProfile, setSavingProfile] = useState(false)

    // edit deal modal states
    const [editItem, setEditItem] = useState<any>(null)
    const [editTitle, setEditTitle] = useState("")
    const [editShop, setEditShop] = useState("")
    const [editPrice, setEditPrice] = useState("")
    const [editQty, setEditQty] = useState("")
    const [editTime, setEditTime] = useState("")

    useEffect(() => {
        fetchMyShop()
        loadUserData()
    }, [user?.uid])

    const loadUserData = async () => {
        const profile = await getUserProfile()
        if (profile?.phone) {
            setUserPhone(profile.phone)
        }
    }

    const openSettings = () => {
        setSetName(user?.displayName || "")
        setSetPhone(userPhone || myShop?.phone || "")
        setSetShopName(myShop?.shopName || "")
        setSetShopCity(myShop?.city || "")
        setShowSettings(true)
    }

    const handleSaveSettings = async () => {
        if (!setName.trim()) {
            Alert.alert("Missing Name", "Please enter your full name.")
            return
        }

        try {
            setSavingProfile(true)
            await saveUserProfile(setName, setPhone)

            if (myShop && setShopName.trim() && setShopCity.trim()) {
                await saveShop(
                    setShopName.trim(),
                    myShop.shopType,
                    setShopCity.trim(),
                    setPhone.trim() || myShop.phone
                )
                await fetchMyShop()
            }

            if (auth.currentUser) {
                setUser({ ...auth.currentUser })
            }
            setUserPhone(setPhone.trim())
            setShowSettings(false)
            Alert.alert("Saved 🎉", "Your profile details have been updated!")
        } catch (err) {
            console.error(err)
            Alert.alert("Error", "Could not update profile.")
        } finally {
            setSavingProfile(false)
        }
    }

    const handleChangePassword = async () => {
        if (!user?.email) return
        const ok = await resetPassword(user.email)
        if (ok) {
            Alert.alert(
                "Reset Email Sent 📧",
                `Password reset link sent to ${user.email}. Check your inbox or spam.`
            )
        }
    }

    const myDeals = deals.filter((d: any) => d.userId === user?.uid)

    let totalPacksLeft = 0
    myDeals.forEach((d: any) => {
        totalPacksLeft = totalPacksLeft + (Number(d.quantity) || 0)
    })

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

    const handleDelete = (item: any) => {
        Alert.alert("Delete Deal", "Are you sure you want to delete this deal?", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Delete",
                style: "destructive",
                onPress: async () => {
                    try {
                        await deleteDeal(item.id)
                        await fetchDeals()
                        await sendNotify(
                            "Deal Deleted 🗑️",
                            `${item.title} was removed from RasaDeal.`
                        )
                        Alert.alert("Deleted", "Your food deal has been deleted.")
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
                        {userPhone ? <Text style={styles.phoneText}>📞 {userPhone}</Text> : null}
                        <View style={styles.roleBadge}>
                            <Text style={styles.roleText}>
                                {myShop ? `Shop Partner • ${myShop.shopName}` : "Food Saver"}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.topBtns}>
                        <TouchableOpacity style={styles.settingsBtn} onPress={openSettings}>
                            <Ionicons name="settings-outline" size={20} color="#FFFFFF" />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
                            <Ionicons name="log-out-outline" size={20} color="#FFFFFF" />
                        </TouchableOpacity>
                    </View>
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
                renderItem={({ item }: any) => {
                    const expired = item.expiresAt && Date.now() > item.expiresAt

                    return (
                        <View style={styles.card}>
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
                                                expired ? styles.expiredText : styles.activeText
                                            ]}
                                        >
                                            {expired ? "EXPIRED" : "ACTIVE"}
                                        </Text>
                                    </View>
                                </View>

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
                                        onPress={() => handleDelete(item)}
                                    >
                                        <Ionicons name="trash-outline" size={16} color={COLORS.danger} />
                                        <Text style={styles.delText}>Delete</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    )
                }}
            />

            {/* Profile Settings Modal */}
            <Modal visible={showSettings} transparent animationType="slide">
                <View style={styles.modalBg}>
                    <View style={styles.modalCard}>
                        <ScrollView showsVerticalScrollIndicator={false}>
                            <View style={styles.modalTopRow}>
                                <Text style={styles.modalTitle}>Profile Settings ⚙️</Text>
                                <TouchableOpacity onPress={() => setShowSettings(false)}>
                                    <Ionicons name="close" size={24} color={COLORS.text} />
                                </TouchableOpacity>
                            </View>

                            <Text style={styles.label}>Full Name</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Your Name"
                                value={setName}
                                onChangeText={setSetName}
                            />

                            <Text style={styles.label}>Mobile Number</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="0771234567"
                                keyboardType="phone-pad"
                                value={setPhone}
                                onChangeText={setSetPhone}
                            />

                            {myShop && (
                                <>
                                    <Text style={styles.label}>Shop / Restaurant Name</Text>
                                    <TextInput
                                        style={styles.input}
                                        value={setShopName}
                                        onChangeText={setSetShopName}
                                    />

                                    <Text style={styles.label}>Shop Town / City</Text>
                                    <TextInput
                                        style={styles.input}
                                        value={setShopCity}
                                        onChangeText={setSetShopCity}
                                    />
                                </>
                            )}

                            <TouchableOpacity
                                style={styles.saveFullBtn}
                                onPress={handleSaveSettings}
                                disabled={savingProfile}
                            >
                                {savingProfile ? (
                                    <ActivityIndicator color="#FFFFFF" />
                                ) : (
                                    <Text style={styles.saveModalText}>Save Changes</Text>
                                )}
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.resetPassBtn}
                                onPress={handleChangePassword}
                            >
                                <Ionicons name="key-outline" size={17} color={COLORS.primary} />
                                <Text style={styles.resetPassText}>Send Password Reset Email</Text>
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </View>
            </Modal>

            {/* Edit Food Deal Modal */}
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
    profileRow: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 18 },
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
    phoneText: { fontSize: 12, color: "#FDE047", fontWeight: "700", marginTop: 2 },
    roleBadge: {
        backgroundColor: "rgba(255,255,255,0.16)",
        alignSelf: "flex-start",
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 10,
        marginTop: 6
    },
    roleText: { color: "#A7F3D0", fontSize: 11, fontWeight: "800" },
    topBtns: { flexDirection: "row", gap: 8 },
    settingsBtn: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: "rgba(255,255,255,0.18)",
        justifyContent: "center",
        alignItems: "center"
    },
    logoutBtn: {
        width: 38,
        height: 38,
        borderRadius: 19,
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
    shopStatusRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
    shop: { fontSize: 12, fontWeight: "800", color: COLORS.primary },
    statusBadge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 7 },
    activeBg: { backgroundColor: COLORS.successLight },
    expiredBg: { backgroundColor: "#FEE2E2" },
    statusText: { fontSize: 10, fontWeight: "900" },
    activeText: { color: COLORS.primary },
    expiredText: { color: COLORS.danger },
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
    modalCard: { backgroundColor: "#FFFFFF", borderRadius: 22, padding: 20, maxHeight: "85%" },
    modalTopRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 14
    },
    modalTitle: { fontSize: 20, fontWeight: "900", color: COLORS.text },
    label: { fontSize: 13, fontWeight: "700", color: COLORS.text, marginBottom: 4 },
    input: {
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 12,
        padding: 11,
        marginBottom: 12,
        fontSize: 14,
        color: COLORS.text
    },
    saveFullBtn: {
        backgroundColor: COLORS.accent,
        height: 48,
        borderRadius: 24,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 6
    },
    resetPassBtn: {
        flexDirection: "row",
        backgroundColor: COLORS.successLight,
        height: 46,
        borderRadius: 23,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 10,
        gap: 6
    },
    resetPassText: { color: COLORS.primary, fontWeight: "800", fontSize: 13 },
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