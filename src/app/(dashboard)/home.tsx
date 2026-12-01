import React, { useEffect, useState } from "react"
import {
    View,
    Text,
    FlatList,
    Image,
    ImageBackground,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Alert,
    Linking
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated"
import { useDealStore } from "../../store/useDealStore"
import { useAuthStore } from "../../store/useAuthStore"
import { saveDeal, saveReservation } from "../../services/dealService"
import { COLORS, CATEGORIES } from "../../constants/theme"

const BANNER_IMG =
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=80"

const HomeScreen = () => {
    const { user } = useAuthStore()
    const { deals, loading, fetchDeals, fetchReservations } = useDealStore()

    const [search, setSearch] = useState("")
    const [selectedCat, setSelectedCat] = useState("All")

    useEffect(() => {
        fetchDeals()
    }, [])

    // filter deals by search and category
    const filteredDeals = deals.filter((item: any) => {
        const matchCat = selectedCat === "All" || item.category === selectedCat
        const matchSearch =
            item.title?.toLowerCase().includes(search.toLowerCase()) ||
            item.shopName?.toLowerCase().includes(search.toLowerCase()) ||
            item.city?.toLowerCase().includes(search.toLowerCase())
        return matchCat && matchSearch
    })

    // reserve food pack
    const handleReserve = async (item: any) => {
        if (item.quantity <= 0) {
            Alert.alert("Sold Out", "Sorry, this deal is sold out.")
            return
        }
        try {
            await saveReservation(item)
            await fetchDeals()
            await fetchReservations()
            Alert.alert("Reserved! 🎉", "Check the Reserved tab for your pickup code.")
        } catch (err) {
            console.error(err)
            Alert.alert("Error", "Could not reserve deal.")
        }
    }

    // load demo deals for first time
    const handleLoadSamples = async () => {
        try {
            await saveDeal(
                "Evening Pastry & Croissant Box",
                "The Fab Ceylon",
                "Assorted fresh butter croissants, chicken patties and eclairs baked today.",
                "Bakery",
                1800,
                750,
                5,
                "7:00 PM - 9:30 PM",
                "Colombo 03",
                "0771234567",
                "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80"
            )
            await saveDeal(
                "Seafood Fried Rice & Devilled Chicken",
                "Green Cabin",
                "Fresh dinner surplus pack with large portion fried rice and devilled chicken.",
                "Rice & Curry",
                2200,
                990,
                4,
                "8:00 PM - 10:00 PM",
                "Panadura",
                "0719876543",
                "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80"
            )
            await saveDeal(
                "Glazed Donuts & Iced Latte Combo",
                "Barista Cafe",
                "Box of 4 chocolate glazed donuts and cold brew coffee pack.",
                "Cafe & Snacks",
                1600,
                680,
                6,
                "6:30 PM - 9:00 PM",
                "Galle",
                "0765554433",
                "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=800&q=80"
            )
            fetchDeals()
        } catch (err) {
            console.error(err)
        }
    }

    return (
        <View style={styles.container}>
            <Animated.View entering={FadeInDown.duration(500)}>
                <ImageBackground source={{ uri: BANNER_IMG }} style={styles.banner} resizeMode="cover">
                    <View style={styles.bannerOverlay}>
                        <View style={styles.topRow}>
                            <View>
                                <Text style={styles.greet}>
                                    Hello, {user?.displayName || "Food Saver"} 👋
                                </Text>
                                <Text style={styles.heroTitle}>Rescue Fresh Food</Text>
                            </View>
                            <TouchableOpacity style={styles.refreshBtn} onPress={fetchDeals}>
                                <Ionicons name="refresh" size={20} color="#fff" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.searchBox}>
                            <Ionicons name="search" size={20} color={COLORS.textMuted} />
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
                </ImageBackground>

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
                                <Text style={[styles.catText, active && styles.catTextActive]}>{item}</Text>
                            </TouchableOpacity>
                        )
                    }}
                />
            </Animated.View>

            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                </View>
            ) : (
                <FlatList
                    data={filteredDeals}
                    keyExtractor={(item: any) => item.id}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={
                        <View style={styles.emptyBox}>
                            <Ionicons name="fast-food-outline" size={54} color={COLORS.textMuted} />
                            <Text style={styles.emptyTitle}>No Food Deals Found</Text>
                            <Text style={styles.emptySub}>
                                Load sample bakery & restaurant deals to see how it looks!
                            </Text>
                            <TouchableOpacity style={styles.sampleBtn} onPress={handleLoadSamples}>
                                <Ionicons name="sparkles" size={18} color="#fff" />
                                <Text style={styles.sampleBtnText}>Load Demo Food Deals</Text>
                            </TouchableOpacity>
                        </View>
                    }
                    renderItem={({ item, index }: any) => {
                        const offPercent =
                            item.originalPrice > 0
                                ? Math.round(((item.originalPrice - item.discountPrice) / item.originalPrice) * 100)
                                : 50

                        return (
                            <Animated.View
                                entering={FadeInUp.duration(500).delay(index * 90)}
                                style={styles.card}
                            >
                                <View style={styles.imgWrap}>
                                    <Image source={{ uri: item.imageUrl }} style={styles.cardImg} resizeMode="cover" />
                                    <View style={styles.discountBadge}>
                                        <Text style={styles.discountText}>{offPercent}% OFF</Text>
                                    </View>
                                    <View
                                        style={[
                                            styles.qtyBadge,
                                            item.quantity <= 0 && { backgroundColor: COLORS.danger }
                                        ]}
                                    >
                                        <Text style={styles.qtyText}>
                                            {item.quantity > 0 ? `${item.quantity} Left` : "Sold Out"}
                                        </Text>
                                    </View>
                                </View>

                                <View style={styles.cardBody}>
                                    <View style={styles.shopRow}>
                                        <Text style={styles.shopName}>{item.shopName}</Text>
                                        <View style={styles.cityRow}>
                                            <Ionicons name="location" size={14} color={COLORS.primary} />
                                            <Text style={styles.cityText}>{item.city}</Text>
                                        </View>
                                    </View>

                                    <Text style={styles.dealTitle}>{item.title}</Text>
                                    <Text style={styles.dealDesc} numberOfLines={2}>
                                        {item.description}
                                    </Text>

                                    <View style={styles.timeRow}>
                                        <Ionicons name="time-outline" size={15} color={COLORS.accent} />
                                        <Text style={styles.timeText}>Pickup: {item.pickupTime}</Text>
                                    </View>

                                    <View style={styles.bottomRow}>
                                        <View>
                                            <Text style={styles.oldPrice}>Rs. {item.originalPrice}</Text>
                                            <Text style={styles.newPrice}>Rs. {item.discountPrice}</Text>
                                        </View>

                                        <View style={styles.actionRow}>
                                            {item.phone ? (
                                                <TouchableOpacity
                                                    style={styles.callBtn}
                                                    onPress={() => Linking.openURL(`tel:${item.phone}`)}
                                                >
                                                    <Ionicons name="call-outline" size={19} color={COLORS.primary} />
                                                </TouchableOpacity>
                                            ) : null}

                                            <TouchableOpacity
                                                style={[
                                                    styles.reserveBtn,
                                                    item.quantity <= 0 && { backgroundColor: COLORS.textMuted }
                                                ]}
                                                onPress={() => handleReserve(item)}
                                                disabled={item.quantity <= 0}
                                            >
                                                <Text style={styles.reserveBtnText}>
                                                    {item.quantity > 0 ? "Reserve Bag" : "Sold Out"}
                                                </Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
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
    banner: { width: "100%", height: 185 },
    bannerOverlay: {
        flex: 1,
        backgroundColor: "rgba(15, 23, 42, 0.65)",
        paddingHorizontal: 20,
        paddingTop: 22,
        paddingBottom: 18,
        justifyContent: "space-between"
    },
    topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
    greet: { color: "#E2E8F0", fontSize: 13, fontWeight: "600" },
    heroTitle: { color: "#FFFFFF", fontSize: 26, fontWeight: "800", marginTop: 2 },
    refreshBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: "rgba(255,255,255,0.2)",
        justifyContent: "center",
        alignItems: "center"
    },
    searchBox: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        paddingHorizontal: 14,
        height: 48,
        gap: 10
    },
    searchInput: { flex: 1, fontSize: 14, color: COLORS.text },
    catList: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
    catChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: COLORS.border,
        marginRight: 8
    },
    catChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
    catText: { fontSize: 13, fontWeight: "600", color: COLORS.textMuted },
    catTextActive: { color: "#FFFFFF" },
    center: { flex: 1, justifyContent: "center", alignItems: "center" },
    listContent: { paddingHorizontal: 16, paddingBottom: 24 },
    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        marginBottom: 18,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: COLORS.border,
        elevation: 3
    },
    imgWrap: { position: "relative", height: 175, width: "100%" },
    cardImg: { width: "100%", height: "100%" },
    discountBadge: {
        position: "absolute",
        top: 12,
        left: 12,
        backgroundColor: COLORS.accent,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 10
    },
    discountText: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },
    qtyBadge: {
        position: "absolute",
        top: 12,
        right: 12,
        backgroundColor: COLORS.primary,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 10
    },
    qtyText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },
    cardBody: { padding: 16 },
    shopRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
    shopName: { fontSize: 13, fontWeight: "700", color: COLORS.primary },
    cityRow: { flexDirection: "row", alignItems: "center", gap: 3 },
    cityText: { fontSize: 12, color: COLORS.textMuted, fontWeight: "600" },
    dealTitle: { fontSize: 18, fontWeight: "800", color: COLORS.text, marginTop: 4 },
    dealDesc: { fontSize: 13, color: COLORS.textMuted, marginTop: 4, lineHeight: 18 },
    timeRow: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 10 },
    timeText: { fontSize: 12, fontWeight: "600", color: COLORS.accent },
    bottomRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 14,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: COLORS.border
    },
    oldPrice: { fontSize: 12, color: COLORS.textMuted, textDecorationLine: "line-through" },
    newPrice: { fontSize: 20, fontWeight: "800", color: COLORS.text },
    actionRow: { flexDirection: "row", alignItems: "center", gap: 10 },
    callBtn: {
        width: 42,
        height: 42,
        borderRadius: 12,
        backgroundColor: COLORS.successLight,
        justifyContent: "center",
        alignItems: "center"
    },
    reserveBtn: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: 18,
        paddingVertical: 11,
        borderRadius: 12
    },
    reserveBtnText: { color: "#FFFFFF", fontSize: 14, fontWeight: "700" },
    emptyBox: { alignItems: "center", paddingVertical: 50, paddingHorizontal: 24 },
    emptyTitle: { fontSize: 18, fontWeight: "700", color: COLORS.text, marginTop: 12 },
    emptySub: {
        fontSize: 13,
        color: COLORS.textMuted,
        textAlign: "center",
        marginTop: 6,
        marginBottom: 18
    },
    sampleBtn: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: COLORS.primary,
        paddingHorizontal: 20,
        paddingVertical: 13,
        borderRadius: 14,
        gap: 8
    },
    sampleBtnText: { color: "#FFFFFF", fontWeight: "700", fontSize: 14 }
})

export default HomeScreen