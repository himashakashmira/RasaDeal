import React, { useState } from "react"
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
import { saveDeal } from "../../services/dealService"
import { useDealStore } from "../../store/useDealStore"
import { COLORS } from "../../constants/theme"

const FOOD_CATS = ["Bakery", "Rice & Curry", "Cafe & Snacks", "Sweets", "Groceries"]
const DEFAULT_IMG =
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80"

const AddDealScreen = () => {
    const router = useRouter()
    const { fetchDeals } = useDealStore()

    const [title, setTitle] = useState("")
    const [shopName, setShopName] = useState("")
    const [description, setDescription] = useState("")
    const [category, setCategory] = useState("Bakery")
    const [originalPrice, setOriginalPrice] = useState("")
    const [discountPrice, setDiscountPrice] = useState("")
    const [quantity, setQuantity] = useState("3")
    const [pickupTime, setPickupTime] = useState("7:00 PM - 9:30 PM")
    const [city, setCity] = useState("")
    const [phone, setPhone] = useState("")
    const [imageUri, setImageUri] = useState("")
    const [saving, setSaving] = useState(false)
    const [locLoading, setLocLoading] = useState(false)

    // take photo using camera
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

    // pick image from gallery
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

    const handleSaveDeal = async () => {
        if (!title.trim() || !shopName.trim() || !discountPrice || !city.trim()) {
            Alert.alert("Missing Fields", "Please fill food title, shop name, price and city.")
            return
        }

        try {
            setSaving(true)
            await saveDeal(
                title.trim(),
                shopName.trim(),
                description.trim() || "Fresh surplus food pack available for pickup.",
                category,
                Number(originalPrice) || Number(discountPrice) * 2,
                Number(discountPrice),
                Number(quantity) || 1,
                pickupTime.trim(),
                city.trim(),
                phone.trim(),
                imageUri || DEFAULT_IMG
            )
            await fetchDeals()
            Alert.alert("Success 🎉", "Your food deal is now live!")
            setTitle("")
            setShopName("")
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

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
            <Animated.View entering={FadeInDown.duration(500)}>
                <Text style={styles.headerTitle}>Post Surplus Deal 🥐</Text>
                <Text style={styles.headerSub}>Share extra food packs and reduce food waste</Text>

                <View style={styles.photoCard}>
                    {imageUri ? (
                        <Image source={{ uri: imageUri }} style={styles.previewImg} resizeMode="cover" />
                    ) : (
                        <View style={styles.placeholderBox}>
                            <Ionicons name="camera-outline" size={42} color={COLORS.primary} />
                            <Text style={styles.placeholderText}>Add Food Photo</Text>
                        </View>
                    )}

                    <View style={styles.photoBtnRow}>
                        <TouchableOpacity style={styles.photoBtn} onPress={takePhoto}>
                            <Ionicons name="camera" size={18} color="#fff" />
                            <Text style={styles.photoBtnText}>Open Camera</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.galleryBtn} onPress={pickFromGallery}>
                            <Ionicons name="images" size={18} color={COLORS.primary} />
                            <Text style={styles.galleryBtnText}>Gallery</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.formCard}>
                    <Text style={styles.label}>Category</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catRow}>
                        {FOOD_CATS.map((c) => (
                            <TouchableOpacity
                                key={c}
                                style={[styles.catChip, category === c && styles.catChipActive]}
                                onPress={() => setCategory(c)}
                            >
                                <Text style={[styles.catText, category === c && styles.catTextActive]}>{c}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>

                    <Text style={styles.label}>Food Pack Title</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Ex: Evening Pastry Surprise Box"
                        placeholderTextColor={COLORS.textMuted}
                        value={title}
                        onChangeText={setTitle}
                    />

                    <Text style={styles.label}>Shop / Restaurant Name</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Ex: Perera & Sons / Fab"
                        placeholderTextColor={COLORS.textMuted}
                        value={shopName}
                        onChangeText={setShopName}
                    />

                    <View style={styles.row}>
                        <View style={styles.half}>
                            <Text style={styles.label}>Original Price (Rs)</Text>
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
                            <Text style={styles.label}>Discount Price (Rs)</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="650"
                                placeholderTextColor={COLORS.textMuted}
                                keyboardType="numeric"
                                value={discountPrice}
                                onChangeText={setDiscountPrice}
                            />
                        </View>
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
                            <Text style={styles.label}>Contact Phone</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="0771234567"
                                placeholderTextColor={COLORS.textMuted}
                                keyboardType="phone-pad"
                                value={phone}
                                onChangeText={setPhone}
                            />
                        </View>
                    </View>

                    <Text style={styles.label}>Town / City (GPS)</Text>
                    <View style={styles.locRow}>
                        <TextInput
                            style={[styles.input, { flex: 1, marginBottom: 0 }]}
                            placeholder="Ex: Panadura / Colombo"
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

                    <Text style={[styles.label, { marginTop: 14 }]}>Pickup Time Window</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="7:00 PM - 9:30 PM"
                        placeholderTextColor={COLORS.textMuted}
                        value={pickupTime}
                        onChangeText={setPickupTime}
                    />

                    <Text style={styles.label}>Description</Text>
                    <TextInput
                        style={[styles.input, { height: 75, textAlignVertical: "top" }]}
                        placeholder="What items are inside this pack?"
                        placeholderTextColor={COLORS.textMuted}
                        multiline
                        value={description}
                        onChangeText={setDescription}
                    />

                    <TouchableOpacity
                        style={styles.submitBtn}
                        onPress={handleSaveDeal}
                        disabled={saving}
                    >
                        {saving ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.submitText}>Publish Food Deal</Text>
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
    headerTitle: { fontSize: 24, fontWeight: "800", color: COLORS.text },
    headerSub: { fontSize: 13, color: COLORS.textMuted, marginTop: 3, marginBottom: 16 },
    photoCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        padding: 14,
        borderWidth: 1,
        borderColor: COLORS.border,
        marginBottom: 16
    },
    previewImg: { width: "100%", height: 170, borderRadius: 12, marginBottom: 12 },
    placeholderBox: {
        width: "100%",
        height: 140,
        borderRadius: 12,
        backgroundColor: COLORS.successLight,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 12
    },
    placeholderText: { color: COLORS.primary, fontWeight: "700", marginTop: 6 },
    photoBtnRow: { flexDirection: "row", gap: 10 },
    photoBtn: {
        flex: 1,
        flexDirection: "row",
        backgroundColor: COLORS.primary,
        paddingVertical: 11,
        borderRadius: 12,
        justifyContent: "center",
        alignItems: "center",
        gap: 6
    },
    photoBtnText: { color: "#FFFFFF", fontWeight: "700", fontSize: 13 },
    galleryBtn: {
        flex: 1,
        flexDirection: "row",
        backgroundColor: COLORS.successLight,
        paddingVertical: 11,
        borderRadius: 12,
        justifyContent: "center",
        alignItems: "center",
        gap: 6
    },
    galleryBtnText: { color: COLORS.primary, fontWeight: "700", fontSize: 13 },
    formCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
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
        backgroundColor: "#F8FAFC",
        borderWidth: 1,
        borderColor: COLORS.border,
        marginRight: 8
    },
    catChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
    catText: { fontSize: 12, fontWeight: "600", color: COLORS.textMuted },
    catTextActive: { color: "#FFFFFF" },
    input: {
        backgroundColor: "#F8FAFC",
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 12,
        padding: 12,
        fontSize: 14,
        color: COLORS.text,
        marginBottom: 14
    },
    row: { flexDirection: "row", gap: 10 },
    half: { flex: 1 },
    locRow: { flexDirection: "row", alignItems: "center", gap: 8 },
    gpsBtn: {
        flexDirection: "row",
        backgroundColor: COLORS.accent,
        paddingHorizontal: 14,
        paddingVertical: 13,
        borderRadius: 12,
        alignItems: "center",
        gap: 5
    },
    gpsText: { color: "#FFFFFF", fontWeight: "700", fontSize: 13 },
    submitBtn: {
        backgroundColor: COLORS.primary,
        paddingVertical: 15,
        borderRadius: 14,
        alignItems: "center",
        marginTop: 6
    },
    submitText: { color: "#FFFFFF", fontSize: 16, fontWeight: "800" }
})

export default AddDealScreen