import React, { useState, useCallback } from "react"
import {
    View,
    Text,
    FlatList,
    Image,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Modal,
    ScrollView,
    Alert,
    Linking,
    ActivityIndicator
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import { useDealStore } from "../store/useDealStore"
import { useAuthStore } from "../store/useAuthStore"
import { saveReservation } from "../services/dealService"
import { sendNotify, sendOrderEmail } from "../services/notifyService"
import { COLORS, CATEGORIES } from "../constants/theme"
import profile from "./(dashboard)/profile"

// get discount percent
const getDiscount = (item: any) => {
    if (!item.originalPrice || item.originalPrice <= 0) return 50
    return Math.round(((item.originalPrice - item.discountPrice) / item.originalPrice) * 100)
}

const AllDealsScreen = () => {
    const router = useRouter()
    const { user } = useAuthStore()
    const { deals, fetchDeals, fetchReservations } = useDealStore()

    const [search, setSearch] = useState("")
    const [selectedCat, setSelectedCat] = useState("All")
    const [refreshing, setRefreshing] = useState(false)

    const [selectedDeal, setSelectedDeal] = useState<any>(null)
    const [pickQty, setPickQty] = useState(1)
    const [reserving, setReserving] = useState(false)

    const handleRefresh = useCallback(async () => {
        setRefreshing(true)
        await fetchDeals()
        setRefreshing(false)
    }, [])

    const handleOpenMaps = (item: any) => {
        const query = encodeURIComponent(`${item.shopName} ${item.city} Sri Lanka`)
        Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`)
    }

    const handleReserve = async (item: any) => {
        if (item.quantity <= 0) {
            Alert.alert("Sold Out", "Sorry, this deal is sold out.")
            return
        }
        try {
            setReserving(true)
            const customerName = profile?.name || user?.displayName || "Customer"
            const code = await saveReservation(item, pickQty, customerName)
            await fetchDeals()
            await fetchReservations()
            setSelectedDeal(null)

            await sendNotify(
                "Order Reserved! 🎟️",
                `${item.title} (${pickQty}x) • Code: ${code}`
            )
            await sendOrderEmail(
                user?.email || "",
                user?.displayName || "Food Saver",
                item.title,
                item.shopName,
                item.discountPrice * pickQty,
                item.pickupTime,
                code
            )

            if (item.shopEmail && item.shopEmail !== user?.email) {
                setTimeout(() => {
                    sendOrderEmail(
                        item.shopEmail,
                        `Shop Partner (Order from ${customerName})`,
                        item.title,
                        item.shopName,
                        item.discountPrice * pickQty,
                        item.pickupTime,
                        code
                    )
                }, 1500)
            }

            Alert.alert("Reserved! 🎉", `Pickup Code: ${code}\nCheck Orders tab for your ticket.`)
        } catch (err) {
            console.error(err)
            Alert.alert("Error", "Could not reserve deal.")
        } finally {
            setReserving(false)
        }
    }



    const filtered = deals.filter((item: any) => {
        const notExpired = !item.expiresAt || Date.now() <= item.expiresAt
        const matchCat = selectedCat === "All" || item.category === selectedCat
        const matchSearch =
            item.title?.toLowerCase().includes(search.toLowerCase()) ||
            item.shopName?.toLowerCase().includes(search.toLowerCase()) ||
            item.city?.toLowerCase().includes(search.toLowerCase()) ||
            item.description?.toLowerCase().includes(search.toLowerCase())
        return notExpired && matchCat && matchSearch
    })

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.topRow}>
                    <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                        <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>All Food Deals ({filtered.length})</Text>
                    <View style={{ width: 38 }} />
                </View>

                <View style={styles.searchBar}>
                    <Ionicons name="search" size={18} color={COLORS.textMuted} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search food, shop or town..."
                        placeholderTextColor={COLORS.textMuted}
                        value={search}
                        onChangeText={setSearch}
                    />
                    {search.length > 0 && (
                        <TouchableOpacity onPress={() => setSearch("")}>
                            <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            <View>
                <FlatList
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    data={CATEGORIES}
                    keyExtractor={(item) => item}
                    contentContainerStyle={styles.catList}
                    renderItem={({ item }) => {
                        const active = selectedCat === item
                        return (
                            <TouchableOpacity
                                style={[styles.catChip, active && styles.catChipActive]}
                                onPress={() => setSelectedCat(item)}
                            >
                                <Text style={[styles.catText, active && styles.catTextActive]}>
                                    {item}
                                </Text>
                            </TouchableOpacity>
                        )
                    }}
                />
            </View>

            <FlatList
                data={filtered}
                keyExtractor={(item: any) => item.id}
                contentContainerStyle={styles.list}
                refreshing={refreshing}
                onRefresh={handleRefresh}
                ListEmptyComponent={
                    <View style={styles.emptyBox}>
                        <Ionicons name="fast-food-outline" size={50} color={COLORS.textMuted} />
                        <Text style={styles.emptyText}>No matching food deals</Text>
                    </View>
                }
                renderItem={({ item }: any) => {
                    const off = getDiscount(item)
                    return (
                        <TouchableOpacity
                            style={styles.card}
                            activeOpacity={0.9}
                            onPress={() => {
                                setPickQty(1)
                                setSelectedDeal(item)
                            }}
                        >
                            <View style={styles.imgBox}>
                                <Image source={{ uri: item.imageUrl }} style={styles.img} resizeMode="cover" />
                                <View style={styles.offBadge}>
                                    <Text style={styles.offText}>{off}% OFF</Text>
                                </View>
                            </View>

                            <View style={styles.cardInfo}>
                                <Text style={styles.title} numberOfLines={1}>
                                    {item.title}
                                </Text>
                                <Text style={styles.shop} numberOfLines={1}>
                                    {item.shopName} • {item.city}
                                </Text>
                                <Text style={styles.desc} numberOfLines={2}>
                                    {item.description}
                                </Text>

                                <View style={styles.bottomRow}>
                                    <View style={styles.priceRow}>
                                        <Text style={styles.newPrice}>Rs. {item.discountPrice}</Text>
                                        <Text style={styles.oldPrice}>Rs. {item.originalPrice}</Text>
                                    </View>

                                    <View
                                        style={[
                                            styles.qtyPill,
                                            item.quantity <= 0 && { backgroundColor: "#FEE2E2" }
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.qtyText,
                                                item.quantity <= 0 && { color: COLORS.danger }
                                            ]}
                                        >
                                            {item.quantity > 0 ? `${item.quantity} left` : "Sold Out"}
                                        </Text>
                                    </View>
                                </View>
                            </View>
                        </TouchableOpacity>
                    )
                }}
            />

            {/* Quick Deal Details Modal */}
            <Modal visible={!!selectedDeal} animationType="slide" transparent>
                <View style={styles.modalWrap}>
                    {selectedDeal && (
                        <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
                            <View style={styles.detailHero}>
                                <Image
                                    source={{ uri: selectedDeal.imageUrl }}
                                    style={styles.detailImg}
                                    resizeMode="cover"
                                />
                                <TouchableOpacity
                                    style={styles.backFab}
                                    onPress={() => setSelectedDeal(null)}
                                >
                                    <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
                                </TouchableOpacity>
                            </View>

                            <View style={styles.detailSheet}>
                                <Text style={styles.detailTitle}>{selectedDeal.title}</Text>
                                <Text style={styles.detailShop}>
                                    {selectedDeal.shopName} • {selectedDeal.city}
                                </Text>

                                <View style={styles.detailPriceRow}>
                                    <Text style={styles.detailNewPrice}>
                                        Rs. {selectedDeal.discountPrice}
                                    </Text>
                                    <Text style={styles.detailOldPrice}>
                                        Rs. {selectedDeal.originalPrice}
                                    </Text>
                                </View>

                                <Text style={styles.metaLine}>
                                    Pickup: {selectedDeal.pickupTime} • {selectedDeal.quantity} packs left
                                </Text>

                                <Text style={styles.descHeading}>Description</Text>
                                <Text style={styles.descBody}>{selectedDeal.description}</Text>

                                <View style={styles.quickActionRow}>
                                    <TouchableOpacity
                                        style={styles.mapBtn}
                                        onPress={() => handleOpenMaps(selectedDeal)}
                                    >
                                        <Ionicons name="navigate-outline" size={18} color={COLORS.primary} />
                                        <Text style={styles.mapBtnText}>Directions</Text>
                                    </TouchableOpacity>

                                    {selectedDeal.phone ? (
                                        <TouchableOpacity
                                            style={styles.callShopBtn}
                                            onPress={() => Linking.openURL(`tel:${selectedDeal.phone}`)}
                                        >
                                            <Ionicons name="call-outline" size={18} color={COLORS.accent} />
                                            <Text style={styles.callShopText}>Call Shop</Text>
                                        </TouchableOpacity>
                                    ) : null}
                                </View>

                                <View style={styles.qtyRow}>
                                    <Text style={styles.qtyLabel}>Quantity</Text>
                                    <View style={styles.qtyControl}>
                                        <TouchableOpacity
                                            style={styles.qtyBtn}
                                            onPress={() => setPickQty(Math.max(1, pickQty - 1))}
                                        >
                                            <Ionicons name="remove" size={18} color={COLORS.text} />
                                        </TouchableOpacity>
                                        <Text style={styles.qtyValue}>{pickQty}</Text>
                                        <TouchableOpacity
                                            style={styles.qtyBtn}
                                            onPress={() =>
                                                setPickQty(
                                                    Math.min(selectedDeal.quantity || 1, pickQty + 1)
                                                )
                                            }
                                        >
                                            <Ionicons name="add" size={18} color={COLORS.text} />
                                        </TouchableOpacity>
                                    </View>
                                </View>

                                <TouchableOpacity
                                    style={[
                                        styles.reserveNowBtn,
                                        selectedDeal.quantity <= 0 && { backgroundColor: COLORS.textMuted }
                                    ]}
                                    disabled={selectedDeal.quantity <= 0 || reserving}
                                    onPress={() => handleReserve(selectedDeal)}
                                >
                                    {reserving ? (
                                        <ActivityIndicator color="#FFFFFF" />
                                    ) : (
                                        <Text style={styles.reserveNowText}>
                                            {selectedDeal.quantity > 0
                                                ? `Reserve Now • Rs. ${selectedDeal.discountPrice * pickQty}`
                                                : "Sold Out"}
                                        </Text>
                                    )}
                                </TouchableOpacity>
                            </View>
                        </ScrollView>
                    )}
                </View>
            </Modal>
        </View>
    )
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    header: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: 16,
        paddingTop: 14,
        paddingBottom: 16,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24
    },
    topRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 12
    },
    backBtn: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: "rgba(255,255,255,0.16)",
        justifyContent: "center",
        alignItems: "center"
    },
    headerTitle: { fontSize: 18, fontWeight: "900", color: "#FFFFFF" },
    searchBar: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        borderRadius: 22,
        paddingHorizontal: 14,
        height: 44,
        gap: 8
    },
    searchInput: { flex: 1, fontSize: 14, color: COLORS.text },
    catList: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
    catChip: {
        paddingHorizontal: 14,
        paddingVertical: 7,
        borderRadius: 18,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: COLORS.border,
        marginRight: 8
    },
    catChipActive: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
    catText: { fontSize: 12, fontWeight: "700", color: COLORS.textMuted },
    catTextActive: { color: "#FFFFFF" },
    list: { paddingHorizontal: 16, paddingBottom: 24 },
    card: {
        flexDirection: "row",
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        padding: 10,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
        gap: 12,
        elevation: 2
    },
    imgBox: { position: "relative", width: 102, height: 104, borderRadius: 14, overflow: "hidden" },
    img: { width: "100%", height: "100%" },
    offBadge: {
        position: "absolute",
        top: 6,
        left: 6,
        backgroundColor: COLORS.danger,
        paddingHorizontal: 7,
        paddingVertical: 3,
        borderRadius: 8
    },
    offText: { color: "#FFFFFF", fontSize: 10, fontWeight: "900" },
    cardInfo: { flex: 1, justifyContent: "space-between" },
    title: { fontSize: 15, fontWeight: "800", color: COLORS.text },
    shop: { fontSize: 12, fontWeight: "700", color: COLORS.primary },
    desc: { fontSize: 12, color: COLORS.textMuted, lineHeight: 16 },
    bottomRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 4
    },
    priceRow: { flexDirection: "row", alignItems: "baseline", gap: 6 },
    newPrice: { fontSize: 15, fontWeight: "900", color: COLORS.accent },
    oldPrice: { fontSize: 11, color: COLORS.textMuted, textDecorationLine: "line-through" },
    qtyPill: {
        backgroundColor: COLORS.successLight,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 10
    },
    qtyText: { fontSize: 11, fontWeight: "800", color: COLORS.primary },
    emptyBox: { alignItems: "center", paddingVertical: 60 },
    emptyText: { fontSize: 16, fontWeight: "700", color: COLORS.textMuted, marginTop: 10 },

    // Detail Modal
    modalWrap: { flex: 1, backgroundColor: COLORS.background },
    detailHero: { width: "100%", height: 260, position: "relative" },
    detailImg: { width: "100%", height: "100%" },
    backFab: {
        position: "absolute",
        top: 18,
        left: 18,
        width: 42,
        height: 42,
        borderRadius: 21,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "center",
        alignItems: "center"
    },
    detailSheet: {
        backgroundColor: COLORS.background,
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        marginTop: -24,
        padding: 22,
        paddingBottom: 34
    },
    detailTitle: { fontSize: 22, fontWeight: "900", color: COLORS.text },
    detailShop: { fontSize: 14, fontWeight: "700", color: COLORS.primary, marginTop: 4 },
    detailPriceRow: { flexDirection: "row", alignItems: "baseline", gap: 10, marginTop: 12 },
    detailNewPrice: { fontSize: 26, fontWeight: "900", color: COLORS.text },
    detailOldPrice: { fontSize: 16, color: COLORS.textMuted, textDecorationLine: "line-through" },
    metaLine: { fontSize: 13, fontWeight: "700", color: COLORS.accent, marginTop: 8, marginBottom: 16 },
    descHeading: { fontSize: 15, fontWeight: "800", color: COLORS.text, marginBottom: 4 },
    descBody: { fontSize: 14, color: COLORS.textMuted, lineHeight: 20, marginBottom: 18 },
    quickActionRow: { flexDirection: "row", gap: 12, marginBottom: 18 },
    mapBtn: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: COLORS.successLight,
        paddingVertical: 12,
        borderRadius: 14,
        gap: 6
    },
    mapBtnText: { color: COLORS.primary, fontWeight: "800", fontSize: 13 },
    callShopBtn: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: COLORS.accentLight,
        paddingVertical: 12,
        borderRadius: 14,
        gap: 6
    },
    callShopText: { color: COLORS.accent, fontWeight: "800", fontSize: 13 },
    qtyRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 18
    },
    qtyLabel: { fontSize: 16, fontWeight: "800", color: COLORS.text },
    qtyControl: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingHorizontal: 8,
        paddingVertical: 4,
        gap: 14
    },
    qtyBtn: {
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: "#F1F5F9",
        justifyContent: "center",
        alignItems: "center"
    },
    qtyValue: { fontSize: 16, fontWeight: "800", color: COLORS.text },
    reserveNowBtn: {
        backgroundColor: COLORS.accent,
        height: 54,
        borderRadius: 27,
        justifyContent: "center",
        alignItems: "center"
    },
    reserveNowText: { color: "#FFFFFF", fontSize: 16, fontWeight: "900" }
})

export default AllDealsScreen