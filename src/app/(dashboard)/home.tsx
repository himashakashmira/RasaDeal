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
import * as Location from "expo-location"
import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated"
import { useDealStore } from "../../store/useDealStore"
import { useAuthStore } from "../../store/useAuthStore"
import { saveReservation } from "../../services/dealService"
import { sendNotify, sendOrderEmail } from "../../services/notifyService"
import { COLORS, CATEGORIES } from "../../constants/theme"
import profile from "./profile"

const HEADER_BG =
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=80"

const POPULAR_CITIES = [
    "All Areas",
    "Colombo",
    "Piliyandala",
    "Kadawatha",
    "Maradana",
    "Beliatta",
    "Matara",
    "Galle",
    "Panadura",
    "Kandy"
]

const isExpired = (item: any) => {
    if (!item.expiresAt) return false
    return Date.now() > item.expiresAt
}

const getDiscount = (item: any) => {
    if (!item.originalPrice || item.originalPrice <= 0) return 50
    return Math.round(((item.originalPrice - item.discountPrice) / item.originalPrice) * 100)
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
    const offPercent = getDiscount(item)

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
                    <View style={styles.qtyFloatBadge}>
                        <Text style={styles.qtyFloatText}>
                            {item.quantity > 0 ? `${item.quantity} left` : "Sold Out"}
                        </Text>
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

                        <View style={styles.timePill}>
                            <Ionicons name="time-outline" size={13} color={COLORS.primary} />
                            <Text style={styles.timePillText}>{item.pickupTime}</Text>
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
    const { deals, loading, error, fetchDeals, fetchReservations } = useDealStore()

    const [search, setSearch] = useState("")
    const [selectedCat, setSelectedCat] = useState("All")
    const [selectedCity, setSelectedCity] = useState("All Areas")
    const [showCityModal, setShowCityModal] = useState(false)
    const [customCity, setCustomCity] = useState("")
    const [gpsLoading, setGpsLoading] = useState(false)
    const [refreshing, setRefreshing] = useState(false)

    // carousel state
    const sliderRef = useRef<any>(null)
    const [activeSlide, setActiveSlide] = useState(0)

    // detail modal & success ticket states
    const [selectedDeal, setSelectedDeal] = useState<any>(null)
    const [pickQty, setPickQty] = useState(1)
    const [reserving, setReserving] = useState(false)
    const [successCode, setSuccessCode] = useState("")

    useEffect(() => {
        fetchDeals()
    }, [])

    // merge preset cities and cities from db
    const dbCities = deals.map((d: any) => d.city).filter(Boolean)
    const cityList = Array.from(new Set([...POPULAR_CITIES, ...dbCities]))

    const activeDeals = deals.filter((item: any) => !isExpired(item))

    const featuredDeals = activeDeals
        .filter((d: any) => d.quantity > 0)
        .sort((a: any, b: any) => getDiscount(b) - getDiscount(a))
        .slice(0, 3)

    // auto scroll top deals every 4 seconds
    useEffect(() => {
        if (featuredDeals.length <= 1) return

        const autoTimer = setInterval(() => {
            setActiveSlide((prev) => {
                const next = (prev + 1) % featuredDeals.length
                sliderRef.current?.scrollToIndex({ index: next, animated: true })
                return next
            })
        }, 4000)
        return () => clearInterval(autoTimer)
    }, [featuredDeals.length])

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

    // detect current town via gps
    const handleDetectCity = async () => {
        try {
            setGpsLoading(true)
            const { status } = await Location.requestForegroundPermissionsAsync()
            if (status !== "granted") {
                Alert.alert("Permission Denied", "Location permission needed.")
                return
            }
            const loc = await Location.getCurrentPositionAsync({})
            const place = await Location.reverseGeocodeAsync({
                latitude: loc.coords.latitude,
                longitude: loc.coords.longitude
            })
            if (place.length > 0) {
                const town = place[0].city || place[0].subregion || place[0].region || "Colombo"
                setSelectedCity(town)
                setShowCityModal(false)
            }
        } catch (err) {
            console.error(err)
            Alert.alert("Location Error", "Could not detect your town.")
        } finally {
            setGpsLoading(false)
        }
    }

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
            const code = await saveReservation(item, pickQty)
            setReserving(false)
            setSelectedDeal(null)
            setSuccessCode(code)

            fetchDeals()
            fetchReservations()
            sendNotify("Order Reserved! 🎟️", `${item.title} (${pickQty}x) • Code: ${code}`)
            sendOrderEmail(
                user?.email || "",
                profile?.name || user?.displayName || "Food Saver",
                item.title,
                item.shopName,
                item.discountPrice * pickQty,
                item.pickupTime,
                code
            )
            await fetchDeals()
            await fetchReservations()
            setSelectedDeal(null)
            setSuccessCode(code)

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
        } catch (err) {
            console.error(err)
            Alert.alert("Error", "Could not reserve deal.")
        } finally {
            setReserving(false)
        }
    }

    // filter deals by category, city and search
    const filteredDeals = activeDeals.filter((item: any) => {
        const matchCat = selectedCat === "All" || item.category === selectedCat
        const matchCity =
            selectedCity === "All Areas" ||
            item.city?.toLowerCase().includes(selectedCity.toLowerCase())
        const matchSearch =
            item.title?.toLowerCase().includes(search.toLowerCase()) ||
            item.shopName?.toLowerCase().includes(search.toLowerCase()) ||
            item.city?.toLowerCase().includes(search.toLowerCase())
        return matchCat && matchCity && matchSearch
    })

    const detailOffPercent = selectedDeal ? getDiscount(selectedDeal) : 50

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
                                    <TouchableOpacity
                                        style={styles.locPillBtn}
                                        onPress={() => setShowCityModal(true)}
                                    >
                                        <Ionicons name="location" size={16} color={COLORS.accent} />
                                        <Text style={styles.locText}>{selectedCity}</Text>
                                        <Ionicons name="chevron-down" size={15} color="#FFFFFF" />
                                    </TouchableOpacity>

                                    <View style={styles.rightTop}>
                                        <Text style={styles.userGreet}>
                                            Hi, {user?.displayName?.split(" ")[0] || "Saver"}
                                        </Text>
                                        <TouchableOpacity style={styles.bellBtn} onPress={handleRefresh}>
                                            <Ionicons name="refresh" size={18} color="#FFFFFF" />
                                        </TouchableOpacity>
                                    </View>
                                </View>

                                <View style={styles.searchBar}>
                                    <Ionicons name="search" size={19} color={COLORS.textMuted} />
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

                                {featuredDeals.length > 0 ? (
                                    <View>
                                        <FlatList
                                            ref={sliderRef}
                                            data={featuredDeals}
                                            horizontal
                                            pagingEnabled
                                            showsHorizontalScrollIndicator={false}
                                            keyExtractor={(item: any) => item.id}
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
                                            renderItem={({ item }: any) => (
                                                <TouchableOpacity
                                                    activeOpacity={0.9}
                                                    onPress={() => handleOpenDeal(item)}
                                                    style={{ width: slideWidth }}
                                                >
                                                    <View style={styles.glassCard}>
                                                        <View style={styles.flashLeft}>
                                                            <View style={styles.flashTag}>
                                                                <Text style={styles.flashTagText}>
                                                                    {getDiscount(item)}% OFF 🔥
                                                                </Text>
                                                            </View>
                                                            <Text style={styles.flashTitle} numberOfLines={2}>
                                                                {item.title}
                                                            </Text>
                                                            <Text style={styles.flashSub} numberOfLines={1}>
                                                                {item.shopName} • {item.city}
                                                            </Text>
                                                            <View style={styles.timerBox}>
                                                                <Text style={styles.timerText}>
                                                                    Rs. {item.discountPrice} • {item.quantity} Left
                                                                </Text>
                                                            </View>
                                                        </View>
                                                        <Image
                                                            source={{ uri: item.imageUrl }}
                                                            style={styles.flashImg}
                                                        />
                                                    </View>
                                                </TouchableOpacity>
                                            )}
                                        />

                                        {featuredDeals.length > 1 && (
                                            <View style={styles.dotsRow}>
                                                {featuredDeals.map((s: any, idx: number) => (
                                                    <View
                                                        key={s.id}
                                                        style={[
                                                            styles.dot,
                                                            activeSlide === idx && styles.dotActive
                                                        ]}
                                                    />
                                                ))}
                                            </View>
                                        )}
                                    </View>
                                ) : (
                                    <TouchableOpacity
                                        activeOpacity={0.9}
                                        onPress={() => router.push("/add")}
                                        style={styles.glassCard}
                                    >
                                        <View style={styles.flashLeft}>
                                            <View style={styles.flashTag}>
                                                <Text style={styles.flashTagText}>RasaDeal 🌱</Text>
                                            </View>
                                            <Text style={styles.flashTitle}>No Active Deals Yet</Text>
                                            <Text style={styles.flashSub}>
                                                Tap here to post your first surplus deal
                                            </Text>
                                        </View>
                                        <View style={styles.emptyBannerIcon}>
                                            <Ionicons name="add-circle" size={44} color={COLORS.accent} />
                                        </View>
                                    </TouchableOpacity>
                                )}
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

                        {error && (
                            <View style={styles.errorBox}>
                                <Ionicons name="alert-circle" size={18} color={COLORS.danger} />
                                <Text style={styles.errorText}>{error}</Text>
                            </View>
                        )}

                        <View style={styles.secHeader}>
                            <Text style={styles.secTitle}>
                                {selectedCity === "All Areas"
                                    ? `Today's Deals (${filteredDeals.length})`
                                    : `Deals in ${selectedCity} (${filteredDeals.length})`}
                            </Text>
                            <TouchableOpacity onPress={() => router.push("/all-deals" as any)}>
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
                            <Ionicons name="location-outline" size={54} color={COLORS.textMuted} />
                            <Text style={styles.emptyTitle}>
                                {selectedCity === "All Areas"
                                    ? "No Food Deals Found"
                                    : `No Deals in ${selectedCity} Yet`}
                            </Text>
                            <Text style={styles.emptySub}>
                                {selectedCity === "All Areas"
                                    ? "Post a fresh surplus food deal from your shop!"
                                    : "Try checking All Areas or post a deal in this town."}
                            </Text>
                            {selectedCity !== "All Areas" ? (
                                <TouchableOpacity
                                    style={styles.sampleBtn}
                                    onPress={() => setSelectedCity("All Areas")}
                                >
                                    <Ionicons name="globe-outline" size={18} color="#fff" />
                                    <Text style={styles.sampleBtnText}>Show All Sri Lanka</Text>
                                </TouchableOpacity>
                            ) : (
                                <TouchableOpacity
                                    style={styles.sampleBtn}
                                    onPress={() => router.push("/add")}
                                >
                                    <Ionicons name="add-circle-outline" size={20} color="#fff" />
                                    <Text style={styles.sampleBtnText}>Post a Food Deal</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    )
                }
                renderItem={({ item, index }: any) => (
                    <View style={styles.cardPad}>
                        <DealCard item={item} index={index} onOpen={handleOpenDeal} />
                    </View>
                )}
            />

            {/* Location Filter Modal */}
            <Modal visible={showCityModal} animationType="slide" transparent>
                <View style={styles.cityModalBg}>
                    <View style={styles.cityModalCard}>
                        <View style={styles.cityModalTop}>
                            <Text style={styles.cityModalTitle}>Select Your Area 📍</Text>
                            <TouchableOpacity onPress={() => setShowCityModal(false)}>
                                <Ionicons name="close" size={24} color={COLORS.text} />
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity style={styles.gpsDetectBtn} onPress={handleDetectCity}>
                            {gpsLoading ? (
                                <ActivityIndicator color="#FFFFFF" size="small" />
                            ) : (
                                <>
                                    <Ionicons name="locate" size={18} color="#FFFFFF" />
                                    <Text style={styles.gpsDetectText}>Use My Current GPS Location</Text>
                                </>
                            )}
                        </TouchableOpacity>

                        <View style={styles.customCityRow}>
                            <TextInput
                                style={styles.customCityInput}
                                placeholder="Or type town (e.g. Beliatta, Piliyandala)..."
                                placeholderTextColor={COLORS.textMuted}
                                value={customCity}
                                onChangeText={setCustomCity}
                            />
                            <TouchableOpacity
                                style={styles.applyCityBtn}
                                onPress={() => {
                                    if (!customCity.trim()) return
                                    setSelectedCity(customCity.trim())
                                    setCustomCity("")
                                    setShowCityModal(false)
                                }}
                            >
                                <Text style={styles.applyCityText}>Go</Text>
                            </TouchableOpacity>
                        </View>

                        <Text style={styles.popularLabel}>Popular Cities & Towns</Text>
                        <View style={styles.cityChipsWrap}>
                            {cityList.map((cityName: any) => {
                                const active =
                                    selectedCity.toLowerCase() === cityName.toLowerCase()
                                return (
                                    <TouchableOpacity
                                        key={cityName}
                                        style={[
                                            styles.cityChip,
                                            active && styles.cityChipActive
                                        ]}
                                        onPress={() => {
                                            setSelectedCity(cityName)
                                            setShowCityModal(false)
                                        }}
                                    >
                                        <Text
                                            style={[
                                                styles.cityChipText,
                                                active && styles.cityChipTextActive
                                            ]}
                                        >
                                            {cityName}
                                        </Text>
                                    </TouchableOpacity>
                                )
                            })}
                        </View>
                    </View>
                </View>
            </Modal>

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
                                        <Ionicons name="pricetag" size={14} color={COLORS.accent} />
                                        <Text style={styles.ratingText}>{selectedDeal.category}</Text>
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
                                            <View style={{ flex: 1 }}>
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
    headerBgImg: { position: "absolute", width: "100%", height: "100%" },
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
    locPillBtn: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "rgba(255, 255, 255, 0.16)",
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 20,
        gap: 5
    },
    locText: { color: "#FFFFFF", fontSize: 13, fontWeight: "800" },
    rightTop: { flexDirection: "row", alignItems: "center", gap: 10 },
    userGreet: { color: "#A7F3D0", fontSize: 13, fontWeight: "700" },
    bellBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: "rgba(255,255,255,0.16)",
        justifyContent: "center",
        alignItems: "center"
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
    flashTitle: { color: "#FFFFFF", fontSize: 18, fontWeight: "900", lineHeight: 22 },
    flashSub: { color: "#E2E8F0", fontSize: 12, fontWeight: "600", marginTop: 4 },
    timerBox: {
        backgroundColor: "rgba(255, 255, 255, 0.92)",
        alignSelf: "flex-start",
        paddingHorizontal: 12,
        paddingVertical: 5,
        borderRadius: 10,
        marginTop: 10
    },
    timerText: { color: COLORS.text, fontSize: 12, fontWeight: "900" },
    flashImg: {
        width: 104,
        height: 104,
        borderRadius: 52,
        borderWidth: 2.5,
        borderColor: "rgba(255, 255, 255, 0.7)"
    },
    emptyBannerIcon: {
        width: 84,
        height: 84,
        borderRadius: 42,
        backgroundColor: "rgba(255, 255, 255, 0.92)",
        justifyContent: "center",
        alignItems: "center"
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
    dotActive: { width: 18, backgroundColor: COLORS.accent },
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
    errorBox: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FEE2E2",
        marginHorizontal: 18,
        padding: 12,
        borderRadius: 12,
        marginTop: 6,
        gap: 8
    },
    errorText: { color: COLORS.danger, fontSize: 13, fontWeight: "600", flex: 1 },
    secHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 18,
        paddingTop: 10,
        paddingBottom: 12
    },
    secTitle: { fontSize: 18, fontWeight: "900", color: COLORS.text },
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
    qtyFloatBadge: {
        position: "absolute",
        top: 12,
        right: 12,
        backgroundColor: "rgba(15, 23, 42, 0.72)",
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 10
    },
    qtyFloatText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800" },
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
    timePillText: { fontSize: 11, fontWeight: "800", color: COLORS.primary },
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

    // City Filter Modal Styles
    cityModalBg: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "flex-end"
    },
    cityModalCard: {
        backgroundColor: COLORS.background,
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        padding: 22,
        paddingBottom: 32
    },
    cityModalTop: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 16
    },
    cityModalTitle: { fontSize: 20, fontWeight: "900", color: COLORS.text },
    gpsDetectBtn: {
        flexDirection: "row",
        backgroundColor: COLORS.primary,
        paddingVertical: 13,
        borderRadius: 16,
        justifyContent: "center",
        alignItems: "center",
        gap: 8,
        marginBottom: 14
    },
    gpsDetectText: { color: "#FFFFFF", fontWeight: "800", fontSize: 14 },
    customCityRow: { flexDirection: "row", gap: 8, marginBottom: 18 },
    customCityInput: {
        flex: 1,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 14,
        paddingHorizontal: 14,
        height: 46,
        fontSize: 14,
        color: COLORS.text
    },
    applyCityBtn: {
        backgroundColor: COLORS.accent,
        paddingHorizontal: 18,
        borderRadius: 14,
        justifyContent: "center",
        alignItems: "center"
    },
    applyCityText: { color: "#FFFFFF", fontWeight: "800", fontSize: 14 },
    popularLabel: { fontSize: 13, fontWeight: "800", color: COLORS.textMuted, marginBottom: 10 },
    cityChipsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    cityChip: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20
    },
    cityChipActive: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
    cityChipText: { fontSize: 13, fontWeight: "700", color: COLORS.text },
    cityChipTextActive: { color: "#FFFFFF" },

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