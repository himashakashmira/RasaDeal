import React, { useState, useEffect } from "react"
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Image,
    StyleSheet,
    Alert,
    ActivityIndicator
} from "react-native"
import * as ImagePicker from "expo-image-picker"
import * as Location from "expo-location"
import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import Animated, { FadeInDown } from "react-native-reanimated"
import { saveDeal, saveShop } from "../../services/dealService"
import { sendNotify } from "../../services/notifyService"
import { useDealStore } from "../../store/useDealStore"
import { useAuthStore } from "../../store/useAuthStore"
import { COLORS } from "../../constants/theme"

const FOOD_CATS = ["Bakery", "Rice & Curry", "Cafe & Snacks", "Sweets", "Groceries"]
const SHOP_TYPES = ["Bakery", "Restaurant", "Cafe", "Grocery"]
const VALID_HOURS = [2, 4, 8, 24]
const DEFAULT_IMG =
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80"

const AddDealScreen = () => {
    const router = useRouter()
    const { user } = useAuthStore()
    const { myShop, fetchMyShop, fetchDeals } = useDealStore()

    // shop registration states
    const [shopName, setShopName] = useState("")
    const [shopType, setShopType] = useState("Bakery")
    const [city, setCity] = useState("")
    const [phone, setPhone] = useState("")
    const [regLoading, setRegLoading] = useState(false)

    // food deal states
    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    const [category, setCategory] = useState("Bakery")
    const [originalPrice, setOriginalPrice] = useState("")
    const [discountPrice, setDiscountPrice] = useState("")
    const [quantity, setQuantity] = useState("3")
    const [pickupTime, setPickupTime] = useState("7:00 PM - 9:30 PM")
    const [validHours, setValidHours] = useState(4)
    const [imageUri, setImageUri] = useState("")
    const [saving, setSaving] = useState(false)
    const [locLoading, setLocLoading] = useState(false)

    useEffect(() => {
        fetchMyShop()
    }, [user?.uid])

    // get current town from gps
    const handleGetLocation = async () => {
        try {
            setLocLoading(true)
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
                setCity(town)
            }
        } catch (err) {
            console.error(err)
            Alert.alert("Location Error", "Could not detect town. Please type manually.")
        } finally {
            setLocLoading(false)
        }
    }

    const handleRegisterShop = async () => {
        if (!shopName.trim() || !city.trim() || !phone.trim()) {
            Alert.alert("Missing Info", "Please fill shop name, city and contact phone.")
            return
        }

        try {
            setRegLoading(true)
            await saveShop(shopName.trim(), shopType, city.trim(), phone.trim())
            await fetchMyShop()
            Alert.alert("Shop Registered 🎉", "Now you can post surplus food deals!")
        } catch (err) {
            console.error(err)
            Alert.alert("Error", "Could not register shop.")
        } finally {
            setRegLoading(false)
        }
    }

    const takePhoto = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync()
        if (status === "granted") {
            const result = await ImagePicker.launchCameraAsync({
                allowsEditing: true,
                aspect: [4, 3],
                quality: 0.3,
                base64: true
            })
            if (!result.canceled) {
                const asset = result.assets[0]
                setImageUri(asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : asset.uri)
            }
        } else {
            Alert.alert("Permission Denied", "Camera permission needed.")
        }
    }

    const pickFromGallery = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
        if (status === "granted") {
            const result = await ImagePicker.launchImageLibraryAsync({
                allowsEditing: true,
                aspect: [4, 3],
                quality: 0.3,
                base64: true
            })
            if (!result.canceled) {
                const asset = result.assets[0]
                setImageUri(asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : asset.uri)
            }
        } else {
            Alert.alert("Permission Denied", "Gallery permission needed.")
        }
    }

    const handleSaveDeal = async () => {
        if (!title.trim() || !discountPrice) {
            Alert.alert("Missing Fields", "Please fill food title and discounted price.")
            return
        }

        try {
            setSaving(true)
            // calc expiry time in milliseconds
            const expiresAt = Date.now() + validHours * 60 * 60 * 1000

            await saveDeal(
                title.trim(),
                myShop.shopName,
                description.trim() || "Fresh surplus food pack available for pickup.",
                category,
                Number(originalPrice) || Number(discountPrice) * 2,
                Number(discountPrice),
                Number(quantity) || 1,
                pickupTime.trim(),
                myShop.city,
                myShop.phone,
                imageUri || DEFAULT_IMG,
                expiresAt
            )
            await fetchDeals()
            await sendNotify("Deal Published! 🥐", `${title.trim()} is now live on RasaDeal.`)
            Alert.alert("Success 🎉", "Your food deal is now live!")
            setTitle("")
            setDescription("")
            setOriginalPrice("")
            setDiscountPrice("")
            setImageUri("")
            router.push("/home")
        } catch (err) {
            console.error(err)
            Alert.alert("Error", "Could not save deal.")
        } finally {
            setSaving(false)
        }
    }

    const origNum = Number(originalPrice)
    const discNum = Number(discountPrice)
    const discountPercent =
        origNum > 0 && discNum > 0 && origNum > discNum
            ? Math.round(((origNum - discNum) / origNum) * 100)
            : 0

    if (!myShop) {
        return (
            <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
                <Animated.View entering={FadeInDown.duration(500)}>
                    <View style={styles.partnerHero}>
                        <View style={styles.partnerIcon}>
                            <Ionicons name="storefront" size={34} color={COLORS.accent} />
                        </View>
                        <Text style={styles.partnerTitle}>Become a Shop Partner</Text>
                        <Text style={styles.partnerSub}>
                            Register your bakery, cafe or restaurant once to start posting surplus food deals.
                        </Text>
                    </View>

                    <View style={styles.formCard}>
                        <Text style={styles.label}>Shop Type</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catRow}>
                            {SHOP_TYPES.map((t) => (
                                <TouchableOpacity
                                    key={t}
                                    style={[styles.catChip, shopType === t && styles.catChipActive]}
                                    onPress={() => setShopType(t)}
                                >
                                    <Text style={[styles.catText, shopType === t && styles.catTextActive]}>
                                        {t}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>

                        <Text style={styles.label}>Shop / Restaurant Name</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Ex: The Fab Ceylon / Green Cabin"
                            placeholderTextColor={COLORS.textMuted}
                            value={shopName}
                            onChangeText={setShopName}
                        />

                        <Text style={styles.label}>Town / City (GPS)</Text>
                        <View style={styles.locRow}>
                            <TextInput
                                style={[styles.input, { flex: 1, marginBottom: 0 }]}
                                placeholder="Ex: Beliatta / Colombo"
                                placeholderTextColor={COLORS.textMuted}
                                value={city}
                                onChangeText={setCity}
                            />
                            <TouchableOpacity style={styles.gpsBtn} onPress={handleGetLocation}>
                                {locLoading ? (
                                    <ActivityIndicator color="#fff" size="small" />
                                ) : (
                                    <>
                                        <Ionicons name="locate" size={18} color="#fff" />
                                        <Text style={styles.gpsText}>GPS</Text>
                                    </>
                                )}
                            </TouchableOpacity>
                        </View>

                        <Text style={[styles.label, { marginTop: 14 }]}>Contact Phone</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="0771234567"
                            placeholderTextColor={COLORS.textMuted}
                            keyboardType="phone-pad"
                            value={phone}
                            onChangeText={setPhone}
                        />

                        <TouchableOpacity
                            style={styles.submitBtn}
                            onPress={handleRegisterShop}
                            disabled={regLoading}
                        >
                            {regLoading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.submitText}>Register Shop & Continue</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </Animated.View>
            </ScrollView>
        )
    }

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
            <Animated.View entering={FadeInDown.duration(500)}>
                <View style={styles.topHeader}>
                    <Text style={styles.headerTitle}>Add Food Deal</Text>
                    <View style={styles.shopBadge}>
                        <Ionicons name="storefront" size={14} color={COLORS.primary} />
                        <Text style={styles.shopBadgeText}>
                            {myShop.shopName} • {myShop.city}
                        </Text>
                    </View>
                </View>

                <View style={styles.photoCard}>
                    {imageUri ? (
                        <Image source={{ uri: imageUri }} style={styles.previewImg} resizeMode="cover" />
                    ) : (
                        <View style={styles.placeholderBox}>
                            <Ionicons name="camera" size={38} color="#FFFFFF" />
                            <Text style={styles.placeholderText}>Add Food Image</Text>
                        </View>
                    )}

                    <View style={styles.photoBtnRow}>
                        <TouchableOpacity style={styles.photoBtn} onPress={takePhoto}>
                            <Ionicons name="camera-outline" size={18} color="#fff" />
                            <Text style={styles.photoBtnText}>Camera</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.galleryBtn} onPress={pickFromGallery}>
                            <Ionicons name="images-outline" size={18} color={COLORS.primary} />
                            <Text style={styles.galleryBtnText}>Gallery</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.formCard}>
                    <Text style={styles.label}>Food Name</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="e.g. Evening Pastry Surprise Box"
                        placeholderTextColor={COLORS.textMuted}
                        value={title}
                        onChangeText={setTitle}
                    />

                    <Text style={styles.label}>Description</Text>
                    <TextInput
                        style={[styles.input, { height: 74, textAlignVertical: "top" }]}
                        placeholder="Enter description..."
                        placeholderTextColor={COLORS.textMuted}
                        multiline
                        value={description}
                        onChangeText={setDescription}
                    />

                    <View style={styles.row}>
                        <View style={styles.half}>
                            <Text style={styles.label}>Original Price (Rs.)</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="1500"
                                placeholderTextColor={COLORS.textMuted}
                                keyboardType="numeric"
                                value={originalPrice}
                                onChangeText={setOriginalPrice}
                            />
                        </View>
                        <View style={styles.half}>
                            <Text style={styles.label}>Discounted Price (Rs.)</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="750"
                                placeholderTextColor={COLORS.textMuted}
                                keyboardType="numeric"
                                value={discountPrice}
                                onChangeText={setDiscountPrice}
                            />
                        </View>
                    </View>

                    {discountPercent > 0 && (
                        <View style={styles.discountPreview}>
                            <Text style={styles.discountPreviewText}>
                                Discount: {discountPercent}% OFF
                            </Text>
                        </View>
                    )}

                    <Text style={styles.label}>Category</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catRow}>
                        {FOOD_CATS.map((c) => (
                            <TouchableOpacity
                                key={c}
                                style={[styles.catChip, category === c && styles.catChipActive]}
                                onPress={() => setCategory(c)}
                            >
                                <Text style={[styles.catText, category === c && styles.catTextActive]}>
                                    {c}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>

                    <Text style={styles.label}>Valid For (Auto-Expires After)</Text>
                    <View style={styles.hoursRow}>
                        {VALID_HOURS.map((hr) => (
                            <TouchableOpacity
                                key={hr}
                                style={[styles.hourChip, validHours === hr && styles.hourChipActive]}
                                onPress={() => setValidHours(hr)}
                            >
                                <Text
                                    style={[
                                        styles.hourText,
                                        validHours === hr && styles.hourTextActive
                                    ]}
                                >
                                    {hr} Hours
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <View style={styles.row}>
                        <View style={styles.half}>
                            <Text style={styles.label}>Packs Available</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="5"
                                placeholderTextColor={COLORS.textMuted}
                                keyboardType="numeric"
                                value={quantity}
                                onChangeText={setQuantity}
                            />
                        </View>
                        <View style={styles.half}>
                            <Text style={styles.label}>Pickup Time</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="7:00 PM - 9:30 PM"
                                placeholderTextColor={COLORS.textMuted}
                                value={pickupTime}
                                onChangeText={setPickupTime}
                            />
                        </View>
                    </View>

                    <TouchableOpacity
                        style={styles.submitBtn}
                        onPress={handleSaveDeal}
                        disabled={saving}
                    >
                        {saving ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.submitText}>Publish Deal</Text>
                        )}
                    </TouchableOpacity>
                </View>
            </Animated.View>
        </ScrollView>
    )
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    scroll: { padding: 18, paddingBottom: 36 },
    topHeader: { marginBottom: 14 },
    headerTitle: { fontSize: 24, fontWeight: "900", color: COLORS.text },
    shopBadge: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        backgroundColor: COLORS.successLight,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 14,
        marginTop: 8,
        gap: 6
    },
    shopBadgeText: { fontSize: 12, fontWeight: "800", color: COLORS.primary },
    partnerHero: {
        backgroundColor: COLORS.primary,
        borderRadius: 24,
        padding: 22,
        alignItems: "center",
        marginBottom: 16
    },
    partnerIcon: {
        width: 66,
        height: 66,
        borderRadius: 33,
        backgroundColor: "#FFFFFF",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 12
    },
    partnerTitle: { fontSize: 22, fontWeight: "900", color: "#FFFFFF" },
    partnerSub: {
        fontSize: 13,
        color: "#E2E8F0",
        textAlign: "center",
        marginTop: 6,
        lineHeight: 19
    },
    photoCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        padding: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
        marginBottom: 16
    },
    previewImg: { width: "100%", height: 170, borderRadius: 14, marginBottom: 12 },
    placeholderBox: {
        width: "100%",
        height: 145,
        borderRadius: 14,
        backgroundColor: COLORS.primary,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 12
    },
    placeholderText: { color: "#FFFFFF", fontWeight: "800", marginTop: 6, fontSize: 14 },
    photoBtnRow: { flexDirection: "row", gap: 10 },
    photoBtn: {
        flex: 1,
        flexDirection: "row",
        backgroundColor: COLORS.primary,
        paddingVertical: 11,
        borderRadius: 14,
        justifyContent: "center",
        alignItems: "center",
        gap: 6
    },
    photoBtnText: { color: "#FFFFFF", fontWeight: "800", fontSize: 13 },
    galleryBtn: {
        flex: 1,
        flexDirection: "row",
        backgroundColor: COLORS.successLight,
        paddingVertical: 11,
        borderRadius: 14,
        justifyContent: "center",
        alignItems: "center",
        gap: 6
    },
    galleryBtnText: { color: COLORS.primary, fontWeight: "800", fontSize: 13 },
    formCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 22,
        padding: 16,
        borderWidth: 1,
        borderColor: COLORS.border
    },
    label: { fontSize: 13, fontWeight: "700", color: COLORS.text, marginBottom: 6 },
    catRow: { marginBottom: 14 },
    catChip: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 18,
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.border,
        marginRight: 8
    },
    catChipActive: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
    catText: { fontSize: 12, fontWeight: "700", color: COLORS.textMuted },
    catTextActive: { color: "#FFFFFF" },
    hoursRow: { flexDirection: "row", gap: 8, marginBottom: 14 },
    hourChip: {
        flex: 1,
        paddingVertical: 9,
        borderRadius: 12,
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: "center"
    },
    hourChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
    hourText: { fontSize: 12, fontWeight: "700", color: COLORS.textMuted },
    hourTextActive: { color: "#FFFFFF" },
    input: {
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 14,
        padding: 12,
        fontSize: 14,
        color: COLORS.text,
        marginBottom: 14
    },
    row: { flexDirection: "row", gap: 10 },
    half: { flex: 1 },
    discountPreview: {
        backgroundColor: COLORS.successLight,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 12,
        alignSelf: "flex-start",
        marginBottom: 14
    },
    discountPreviewText: { color: COLORS.primary, fontWeight: "900", fontSize: 13 },
    locRow: { flexDirection: "row", alignItems: "center", gap: 8 },
    gpsBtn: {
        flexDirection: "row",
        backgroundColor: COLORS.accent,
        paddingHorizontal: 14,
        paddingVertical: 13,
        borderRadius: 14,
        alignItems: "center",
        gap: 5
    },
    gpsText: { color: "#FFFFFF", fontWeight: "800", fontSize: 13 },
    submitBtn: {
        backgroundColor: COLORS.accent,
        height: 52,
        borderRadius: 26,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 6
    },
    submitText: { color: "#FFFFFF", fontSize: 16, fontWeight: "900" }
})

export default AddDealScreen