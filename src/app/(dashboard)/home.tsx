import React, { useEffect, useState, useCallback, useRef } from "react"
import {
    View,
    Text,
    FlatList,
    Image,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Alert,
    Linking,
    Modal,
    ScrollView,
    useWindowDimensions
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated"
import { useDealStore } from "../../store/useDealStore"
import { useAuthStore } from "../../store/useAuthStore"
import { saveDeal, saveReservation } from "../../services/dealService"
import { COLORS, CATEGORIES } from "../../constants/theme"

const HEADER_BG =
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=80"

const PROMO_SLIDES = [
    {
        id: "1",
        tag: "Flash Deal 🔥",
        title: "Up to\n60% OFF",
        sub: "Rescue tonight's fresh surplus",
        showTimer: true,
        badgeText: "",
        img: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: "2",
        tag: "Bakery Special 🥐",
        title: "Fresh Packs\nFrom Rs. 350",
        sub: "End-of-day pastries & breads",
        showTimer: false,
        badgeText: "Save Food Daily",
        img: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: "3",
        tag: "Dinner Rescue 🍛",
        title: "Hot Meals\nHalf Price",
        sub: "Reserve now & pick up fast",
        showTimer: false,
        badgeText: "Zero Waste Hero",
        img: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=600&q=80"
    }
]

// format seconds to HH : MM : SS
const formatTime = (totalSec: number) => {
    const hrs = String(Math.floor(totalSec / 3600)).padStart(2, "0")
    const mins = String(Math.floor((totalSec % 3600) / 60)).padStart(2, "0")
    const secs = String(totalSec % 60).padStart(2, "0")
    return `${hrs} : ${mins} : ${secs}`
}

// get icon for each category
const getCatIcon = (cat: string) => {
    if (cat === "Bakery") return "cafe"
    if (cat === "Rice & Curry") return "restaurant"
    if (cat === "Cafe & Snacks") return "fast-food"
    if (cat === "Sweets") return "ice-cream"
    if (cat === "Groceries") return "basket"
    return "grid"
}

// memoized card to stop extra re-renders
const DealCard = React.memo(({ item, index, onOpen }: any) => {
    const offPercent =
        item.originalPrice > 0
            ? Math.round(((item.originalPrice - item.discountPrice) / item.originalPrice) * 100)
            : 50

    return (
        <Animated.View entering={FadeInUp.duration(450).delay(index * 80)}>
            <TouchableOpacity
                style={styles.card}
                activeOpacity={0.9}
                onPress={() => onOpen(item)}
            >
                <View style={styles.imgWrap}>
                    <Image source={{ uri: item.imageUrl }} style={styles.cardImg} resizeMode="cover" />
                    <View style={styles.discountBadge}>
                        <Text style={styles.discountText}>{offPercent}% OFF</Text>
                    </View>
                    <View style={styles.heartCircle}>
                        <Ionicons name="heart-outline" size={18} color="#FFFFFF" />
                    </View>
                </View>

                <View style={styles.cardBody}>
                    <Text style={styles.dealTitle} numberOfLines={1}>
                        {item.title}
                    </Text>
                    <Text style={styles.shopSub}>
                        {item.shopName} • {item.city}
                    </Text>

                    <View style={styles.cardBottom}>
                        <View style={styles.priceRow}>
                            <Text style={styles.newPrice}>Rs. {item.discountPrice}</Text>
                            <Text style={styles.oldPrice}>Rs. {item.originalPrice}</Text>
                        </View>

                        <View
                            style={[
                                styles.timePill,
                                item.quantity <= 0 && { backgroundColor: "#FEE2E2" }
                            ]}
                        >
                            <Ionicons
                                name="time-outline"
                                size={13}
                                color={item.quantity > 0 ? COLORS.primary : COLORS.danger}
                            />
                            <Text
                                style={[
                                    styles.timePillText,
                                    item.quantity <= 0 && { color: COLORS.danger }
                                ]}
                            >
                                {item.quantity > 0 ? `${item.quantity} left` : "Sold Out"}
                            </Text>
                        </View>
                    </View>
                </View>
            </TouchableOpacity>
        </Animated.View>
    )
})

const HomeScreen = () => {
    const router = useRouter()
    const { width } = useWindowDimensions()
    const slideWidth = width - 36

    const { user } = useAuthStore()
    const { deals, loading, fetchDeals, fetchReservations } = useDealStore()

    const [search, setSearch] = useState("")
    const [selectedCat, setSelectedCat] = useState("All")
    const [refreshing, setRefreshing] = useState(false)

    // promo carousel & countdown state
    const sliderRef = useRef<any>(null)
    const [activeSlide, setActiveSlide] = useState(0)
    const [secondsLeft, setSecondsLeft] = useState(5025)

    // detail modal & success ticket states
    const [selectedDeal, setSelectedDeal] = useState<any>(null)
    const [pickQty, setPickQty] = useState(1)
    const [reserving, setReserving] = useState(false)
    const [successCode, setSuccessCode] = useState("")

    useEffect(() => {
        fetchDeals()
    }, [])

    // live countdown timer
    useEffect(() => {
        const timer = setInterval(() => {
            setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 5025))
        }, 1000)
        return () => clearInterval(timer)
    }, [])

    // auto scroll promo cards every 4 seconds
    useEffect(() => {
        const autoTimer = setInterval(() => {
            setActiveSlide((prev) => {
                const next = (prev + 1) % PROMO_SLIDES.length
                sliderRef.current?.scrollToIndex({ index: next, animated: true })
                return next
            })
        }, 4000)
        return () => clearInterval(autoTimer)
    }, [])

    // pull to refresh handler
    const handleRefresh = useCallback(async () => {
        setRefreshing(true)
        await fetchDeals()
        setRefreshing(false)
    }, [])

    const handleOpenDeal = useCallback((item: any) => {
        setPickQty(1)
        setSelectedDeal(item)
    }, [])

    // open google maps for shop location
    const handleOpenMaps = (item: any) => {
        const query = encodeURIComponent(`${item.shopName} ${item.city} Sri Lanka`)
        Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`)
    }

    // reserve food pack
    const handleReserve = async (item: any) => {
        if (item.quantity <= 0) {
            Alert.alert("Sold Out", "Sorry, this deal is sold out.")
            return
        }
        try {
            setReserving(true)
            const code: any = await saveReservation(item)
            await fetchDeals()
            await fetchReservations()
            setSelectedDeal(null)
            setSuccessCode(
                typeof code === "string" && code
                    ? code
                    : `RD-${Math.floor(1000 + Math.random() * 9000)}`
            )
        } catch (err) {
            console.error(err)
            Alert.alert("Error", "Could not reserve deal.")
        } finally {
            setReserving(false)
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

    // filter deals by search and category
    const filteredDeals = deals.filter((item: any) => {
        const matchCat = selectedCat === "All" || item.category === selectedCat
        const matchSearch =
            item.title?.toLowerCase().includes(search.toLowerCase()) ||
            item.shopName?.toLowerCase().includes(search.toLowerCase()) ||
            item.city?.toLowerCase().includes(search.toLowerCase())
        return matchCat && matchSearch
    })

    const detailOffPercent =
        selectedDeal && selectedDeal.originalPrice > 0
            ? Math.round(
                ((selectedDeal.originalPrice - selectedDeal.discountPrice) /
                    selectedDeal.originalPrice) *
                100
            )
            : 50

    return (
        <View style={styles.container}>
            <FlatList
                data={filteredDeals}
                keyExtractor={(item: any) => item.id}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                refreshing={refreshing}
                onRefresh={handleRefresh}
                ListHeaderComponent={
                    <View>
                        <Animated.View entering={FadeInDown.duration(500)} style={styles.greenHeader}>
                            <Image
                                source={{ uri: HEADER_BG }}
                                style={styles.headerBgImg}
                                resizeMode="cover"
                            />
                            <View style={styles.headerOverlay}>
                                <View style={styles.topBar}>
                                    <View style={styles.locWrap}>
                                        <Ionicons name="location" size={18} color="#FFFFFF" />
                                        <Text style={styles.locText}>Sri Lanka •</Text>
                                        <Text style={styles.userGreet}>
                                            Hi, {user?.displayName?.split(" ")[0] || "Saver"}
                                        </Text>
                                    </View>

                                    <TouchableOpacity style={styles.bellBtn} onPress={handleRefresh}>
                                        <Ionicons name="notifications" size={19} color="#FFFFFF" />
                                        <View style={styles.bellDot} />
                                    </TouchableOpacity>
                                </View>

                                <View style={styles.searchBar}>
                                    <Ionicons name="search" size={19} color={COLORS.textMuted} />
                                    <TextInput
                                        style={styles.searchInput}
                                        placeholder="Search for food deals..."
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

                                <FlatList
                                    ref={sliderRef}
                                    data={PROMO_SLIDES}
                                    horizontal
                                    pagingEnabled
                                    showsHorizontalScrollIndicator={false}
                                    keyExtractor={(item) => item.id}
                                    getItemLayout={(_, index) => ({
                                        length: slideWidth,
                                        offset: slideWidth * index,
                                        index
                                    })}
                                    onMomentumScrollEnd={(e) => {
                                        const idx = Math.round(
                                            e.nativeEvent.contentOffset.x / slideWidth
                                        )
                                        setActiveSlide(idx)
                                    }}
                                    renderItem={({ item }) => (
                                        <View style={{ width: slideWidth }}>
                                            <View style={styles.glassCard}>
                                                <View style={styles.flashLeft}>
                                                    <View style={styles.flashTag}>
                                                        <Text style={styles.flashTagText}>{item.tag}</Text>
                                                    </View>
                                                    <Text style={styles.flashTitle}>{item.title}</Text>
                                                    <Text style={styles.flashSub}>{item.sub}</Text>
                                                    <View style={styles.timerBox}>
                                                        <Text style={styles.timerText}>
                                                            {item.showTimer
                                                                ? formatTime(secondsLeft)
                                                                : item.badgeText}
                                                        </Text>
                                                    </View>
                                                </View>
                                                <Image
                                                    source={{ uri: item.img }}
                                                    style={styles.flashImg}
                                                />
                                            </View>
                                        </View>
                                    )}
                                />

                                <View style={styles.dotsRow}>
                                    {PROMO_SLIDES.map((s, idx) => (
                                        <View
                                            key={s.id}
                                            style={[
                                                styles.dot,
                                                activeSlide === idx && styles.dotActive
                                            ]}
                                        />
                                    ))}
                                </View>
                            </View>
                        </Animated.View>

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
                                        style={styles.catItem}
                                        onPress={() => setSelectedCat(item)}
                                    >
                                        <View
                                            style={[
                                                styles.catIconBox,
                                                active && styles.catIconBoxActive
                                            ]}
                                        >
                                            <Ionicons
                                                name={getCatIcon(item) as any}
                                                size={22}
                                                color={active ? "#FFFFFF" : COLORS.accent}
                                            />
                                        </View>
                                        <Text
                                            style={[
                                                styles.catLabel,
                                                active && styles.catLabelActive
                                            ]}
                                        >
                                            {item}
                                        </Text>
                                    </TouchableOpacity>
                                )
                            }}
                        />

                        <View style={styles.secHeader}>
                            <Text style={styles.secTitle}>Today&apos;s Deals</Text>
                            <TouchableOpacity onPress={() => setSelectedCat("All")}>
                                <Text style={styles.seeAll}>See All →</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                }
                ListEmptyComponent={
                    loading ? (
                        <View style={styles.center}>
                            <ActivityIndicator size="large" color={COLORS.primary} />
                        </View>
                    ) : (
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
                    )
                }
                renderItem={({ item, index }: any) => (
                    <View style={styles.cardPad}>
                        <DealCard item={item} index={index} onOpen={handleOpenDeal} />
                    </View>
                )}
            />

            {/* Deal Details Modal */}
            <Modal visible={!!selectedDeal} animationType="slide" transparent>
                <View style={styles.modalWrap}>
                    {selectedDeal && (
                        <View style={styles.detailContainer}>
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
                                    <View style={styles.detailTopRow}>
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.detailTitle}>{selectedDeal.title}</Text>
                                            <Text style={styles.detailShop}>{selectedDeal.shopName}</Text>
                                        </View>
                                        <View style={styles.greenOffPill}>
                                            <Text style={styles.greenOffText}>{detailOffPercent}% OFF</Text>
                                        </View>
                                    </View>

                                    <View style={styles.ratingRow}>
                                        <Ionicons name="star" size={15} color="#F59E0B" />
                                        <Text style={styles.ratingText}>4.8 (Fresh Quality Verified)</Text>
                                        <Text style={styles.cityDot}>• {selectedDeal.city}</Text>
                                    </View>

                                    <View style={styles.detailPriceRow}>
                                        <Text style={styles.detailNewPrice}>
                                            Rs. {selectedDeal.discountPrice}
                                        </Text>
                                        <Text style={styles.detailOldPrice}>
                                            Rs. {selectedDeal.originalPrice}
                                        </Text>
                                    </View>

                                    <View style={styles.infoGrid}>
                                        <View style={styles.infoCard}>
                                            <View style={styles.infoIconCircle}>
                                                <Ionicons name="alarm-outline" size={20} color={COLORS.danger} />
                                            </View>
                                            <View>
                                                <Text style={styles.infoSmall}>Pickup Window</Text>
                                                <Text style={styles.infoBold}>{selectedDeal.pickupTime}</Text>
                                            </View>
                                        </View>

                                        <View style={styles.infoCard}>
                                            <View
                                                style={[
                                                    styles.infoIconCircle,
                                                    { backgroundColor: COLORS.accentLight }
                                                ]}
                                            >
                                                <Ionicons name="cube-outline" size={20} color={COLORS.accent} />
                                            </View>
                                            <View>
                                                <Text style={styles.infoSmall}>Available</Text>
                                                <Text style={styles.infoBold}>
                                                    {selectedDeal.quantity} packs left
                                                </Text>
                                            </View>
                                        </View>
                                    </View>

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
                                            selectedDeal.quantity <= 0 && {
                                                backgroundColor: COLORS.textMuted
                                            }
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
                        </View>
                    )}
                </View>
            </Modal>

            {/* Reservation Success Ticket Modal */}
            <Modal visible={!!successCode} animationType="fade" transparent>
                <View style={styles.successOverlay}>
                    <View style={styles.successCard}>
                        <View style={styles.checkCircle}>
                            <Ionicons name="checkmark" size={42} color="#FFFFFF" />
                        </View>

                        <Text style={styles.successTitle}>Reservation{"\n"}Successful!</Text>
                        <Text style={styles.successSub}>
                            Your reservation has been confirmed.{"\n"}Show this code at the shop.
                        </Text>

                        <View style={styles.qrTicketBox}>
                            <Text style={styles.ticketCodeText}>{successCode}</Text>
                            <Ionicons name="qr-code-outline" size={115} color={COLORS.text} />
                        </View>

                        <TouchableOpacity
                            style={styles.viewOrdersBtn}
                            onPress={() => {
                                setSuccessCode("")
                                router.push("/orders")
                            }}
                        >
                            <Text style={styles.viewOrdersText}>View My Reservations</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.backHomeBtn}
                            onPress={() => setSuccessCode("")}
                        >
                            <Text style={styles.backHomeText}>Back to Home</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    )
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    listContent: { paddingBottom: 28 },
    greenHeader: {
        position: "relative",
        overflow: "hidden",
        backgroundColor: COLORS.primary,
        borderBottomLeftRadius: 28,
        borderBottomRightRadius: 28
    },
    headerBgImg: {
        position: "absolute",
        width: "100%",
        height: "100%"
    },
    headerOverlay: {
        backgroundColor: "rgba(15, 52, 28, 0.82)",
        paddingHorizontal: 18,
        paddingTop: 14,
        paddingBottom: 16
    },
    topBar: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 14
    },
    locWrap: { flexDirection: "row", alignItems: "center", gap: 5 },
    locText: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },
    userGreet: { color: "#A7F3D0", fontSize: 14, fontWeight: "700" },
    bellBtn: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: "rgba(255,255,255,0.16)",
        justifyContent: "center",
        alignItems: "center"
    },
    bellDot: {
        position: "absolute",
        top: 8,
        right: 9,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: COLORS.accent
    },
    searchBar: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        borderRadius: 24,
        paddingHorizontal: 16,
        height: 46,
        gap: 10,
        marginBottom: 14
    },
    searchInput: { flex: 1, fontSize: 14, color: COLORS.text },
    glassCard: {
        flexDirection: "row",
        backgroundColor: "rgba(255, 255, 255, 0.14)",
        borderWidth: 1,
        borderColor: "rgba(255, 255, 255, 0.26)",
        borderRadius: 22,
        padding: 15,
        alignItems: "center",
        justifyContent: "space-between"
    },
    flashLeft: { flex: 1, paddingRight: 10 },
    flashTag: {
        backgroundColor: COLORS.accent,
        alignSelf: "flex-start",
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        marginBottom: 6
    },
    flashTagText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800" },
    flashTitle: { color: "#FFFFFF", fontSize: 22, fontWeight: "900", lineHeight: 26 },
    flashSub: { color: "#E2E8F0", fontSize: 11, fontWeight: "600", marginTop: 4 },
    timerBox: {
        backgroundColor: "rgba(255, 255, 255, 0.92)",
        alignSelf: "flex-start",
        paddingHorizontal: 12,
        paddingVertical: 5,
        borderRadius: 10,
        marginTop: 10
    },
    timerText: { color: COLORS.text, fontSize: 12, fontWeight: "900", letterSpacing: 0.5 },
    flashImg: {
        width: 108,
        height: 108,
        borderRadius: 54,
        borderWidth: 2.5,
        borderColor: "rgba(255, 255, 255, 0.7)"
    },
    dotsRow: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 6,
        marginTop: 12
    },
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: "rgba(255, 255, 255, 0.35)"
    },
    dotActive: {
        width: 18,
        backgroundColor: COLORS.accent
    },
    catList: { paddingHorizontal: 18, paddingTop: 18, paddingBottom: 8, gap: 14 },
    catItem: { alignItems: "center", marginRight: 12 },
    catIconBox: {
        width: 54,
        height: 54,
        borderRadius: 18,
        backgroundColor: "#FFFFFF",
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 1,
        borderColor: COLORS.border,
        marginBottom: 6
    },
    catIconBoxActive: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
    catLabel: { fontSize: 12, fontWeight: "700", color: COLORS.textMuted },
    catLabelActive: { color: COLORS.text, fontWeight: "800" },
    secHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 18,
        paddingTop: 10,
        paddingBottom: 12
    },
    secTitle: { fontSize: 19, fontWeight: "900", color: COLORS.text },
    seeAll: { fontSize: 13, fontWeight: "800", color: COLORS.accent },
    cardPad: { paddingHorizontal: 18 },
    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 22,
        marginBottom: 16,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: COLORS.border,
        elevation: 2
    },
    imgWrap: { position: "relative", height: 170, width: "100%" },
    cardImg: { width: "100%", height: "100%" },
    discountBadge: {
        position: "absolute",
        top: 12,
        left: 12,
        backgroundColor: COLORS.danger,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 10
    },
    discountText: { color: "#FFFFFF", fontSize: 12, fontWeight: "900" },
    heartCircle: {
        position: "absolute",
        top: 12,
        right: 12,
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: "rgba(0,0,0,0.45)",
        justifyContent: "center",
        alignItems: "center"
    },
    cardBody: { padding: 15 },
    dealTitle: { fontSize: 17, fontWeight: "800", color: COLORS.text },
    shopSub: { fontSize: 13, color: COLORS.textMuted, fontWeight: "600", marginTop: 3 },
    cardBottom: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 12
    },
    priceRow: { flexDirection: "row", alignItems: "baseline", gap: 8 },
    newPrice: { fontSize: 19, fontWeight: "900", color: COLORS.accent },
    oldPrice: { fontSize: 13, color: COLORS.textMuted, textDecorationLine: "line-through" },
    timePill: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: COLORS.successLight,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 12,
        gap: 4
    },
    timePillText: { fontSize: 12, fontWeight: "800", color: COLORS.primary },
    center: { paddingVertical: 50, alignItems: "center" },
    emptyBox: { alignItems: "center", paddingVertical: 40, paddingHorizontal: 24 },
    emptyTitle: { fontSize: 18, fontWeight: "800", color: COLORS.text, marginTop: 12 },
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
        backgroundColor: COLORS.accent,
        paddingHorizontal: 20,
        paddingVertical: 13,
        borderRadius: 24,
        gap: 8
    },
    sampleBtnText: { color: "#FFFFFF", fontWeight: "800", fontSize: 14 },

    // Detail Modal Styles
    modalWrap: { flex: 1, backgroundColor: COLORS.background },
    detailContainer: { flex: 1, backgroundColor: COLORS.background },
    detailHero: { width: "100%", height: 270, position: "relative" },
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
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        marginTop: -26,
        paddingHorizontal: 22,
        paddingTop: 24,
        paddingBottom: 34
    },
    detailTopRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        gap: 12
    },
    detailTitle: { fontSize: 23, fontWeight: "900", color: COLORS.text },
    detailShop: { fontSize: 14, fontWeight: "700", color: COLORS.textMuted, marginTop: 3 },
    greenOffPill: {
        backgroundColor: COLORS.successLight,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 14
    },
    greenOffText: { color: COLORS.primary, fontSize: 13, fontWeight: "900" },
    ratingRow: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 10 },
    ratingText: { fontSize: 13, fontWeight: "700", color: COLORS.text },
    cityDot: { fontSize: 13, fontWeight: "700", color: COLORS.primary },
    detailPriceRow: {
        flexDirection: "row",
        alignItems: "baseline",
        gap: 10,
        marginTop: 14,
        marginBottom: 18
    },
    detailNewPrice: { fontSize: 28, fontWeight: "900", color: COLORS.text },
    detailOldPrice: {
        fontSize: 17,
        fontWeight: "600",
        color: COLORS.textMuted,
        textDecorationLine: "line-through"
    },
    infoGrid: { flexDirection: "row", gap: 12, marginBottom: 20 },
    infoCard: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        padding: 12,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: COLORS.border,
        gap: 10
    },
    infoIconCircle: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: "#FEE2E2",
        justifyContent: "center",
        alignItems: "center"
    },
    infoSmall: { fontSize: 11, color: COLORS.textMuted, fontWeight: "600" },
    infoBold: { fontSize: 13, color: COLORS.text, fontWeight: "800", marginTop: 2 },
    descHeading: { fontSize: 16, fontWeight: "800", color: COLORS.text, marginBottom: 6 },
    descBody: { fontSize: 14, color: COLORS.textMuted, lineHeight: 21, marginBottom: 16 },
    quickActionRow: { flexDirection: "row", gap: 12, marginBottom: 20 },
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
        marginBottom: 20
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
        height: 56,
        borderRadius: 28,
        justifyContent: "center",
        alignItems: "center",
        shadowColor: COLORS.accent,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4
    },
    reserveNowText: { color: "#FFFFFF", fontSize: 17, fontWeight: "900" },

    // Success Ticket Modal Styles
    successOverlay: {
        flex: 1,
        backgroundColor: "rgba(15, 23, 42, 0.65)",
        justifyContent: "center",
        padding: 24
    },
    successCard: {
        backgroundColor: COLORS.background,
        borderRadius: 30,
        padding: 26,
        alignItems: "center"
    },
    checkCircle: {
        width: 76,
        height: 76,
        borderRadius: 38,
        backgroundColor: "#22C55E",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 16
    },
    successTitle: {
        fontSize: 26,
        fontWeight: "900",
        color: COLORS.text,
        textAlign: "center",
        lineHeight: 32
    },
    successSub: {
        fontSize: 13,
        color: COLORS.textMuted,
        textAlign: "center",
        marginTop: 8,
        lineHeight: 19,
        marginBottom: 20
    },
    qrTicketBox: {
        width: "100%",
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        borderWidth: 1.5,
        borderStyle: "dashed",
        borderColor: COLORS.border,
        paddingVertical: 20,
        alignItems: "center",
        marginBottom: 22
    },
    ticketCodeText: {
        fontSize: 24,
        fontWeight: "900",
        color: COLORS.text,
        letterSpacing: 1.5,
        marginBottom: 12
    },
    viewOrdersBtn: {
        width: "100%",
        backgroundColor: "#16A34A",
        height: 52,
        borderRadius: 26,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 12
    },
    viewOrdersText: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },
    backHomeBtn: {
        width: "100%",
        backgroundColor: "#FFFFFF",
        height: 50,
        borderRadius: 25,
        borderWidth: 1,
        borderColor: COLORS.border,
        justifyContent: "center",
        alignItems: "center"
    },
    backHomeText: { color: COLORS.text, fontSize: 15, fontWeight: "800" }
})

export default HomeScreen