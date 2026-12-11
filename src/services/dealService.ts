import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    query,
    setDoc,
    updateDoc,
    where
} from "firebase/firestore"
import { db, auth } from "../config/firebase"

const dealCol = collection(db, "deals")
const reserveCol = collection(db, "reservations")

export const saveShop = async (
    shopName: string,
    shopType: string,
    city: string,
    phone: string
) => {
    const user = auth.currentUser
    if (!user) return

    const docRef = doc(db, "shops", user.uid)
    await setDoc(docRef, {
        userId: user.uid,
        shopName,
        shopType,
        city,
        phone,
        createAt: new Date().toISOString()
    })
}

export const getMyShop = async () => {
    const user = auth.currentUser
    if (!user) return null

    const docRef = doc(db, "shops", user.uid)
    const snap = await getDoc(docRef)
    if (!snap.exists()) return null

    return snap.data()
}

export const saveDeal = async (
    title: string,
    shopName: string,
    description: string,
    category: string,
    originalPrice: number,
    discountPrice: number,
    quantity: number,
    pickupTime: string,
    city: string,
    phone: string,
    imageUrl: string,
    expiresAt: number
) => {
    const user = auth.currentUser

    await addDoc(dealCol, {
        userId: user?.uid,
        shopEmail: user?.email || "",
        title,
        shopName,
        description,
        category,
        originalPrice,
        discountPrice,
        quantity,
        pickupTime,
        city,
        phone,
        imageUrl,
        expiresAt,
        createAt: new Date().toISOString()
    })
}

export const getAllDeals = async () => {
    const snapshot = await getDocs(dealCol)
    return snapshot.docs.map((d) => {
        const id = d.id
        const data = d.data()
        return {
            id,
            userId: data.userId,
            shopEmail: data.shopEmail || "",
            title: data.title,
            shopName: data.shopName,
            description: data.description,
            category: data.category,
            originalPrice: data.originalPrice,
            discountPrice: data.discountPrice,
            quantity: data.quantity,
            pickupTime: data.pickupTime,
            city: data.city,
            phone: data.phone,
            imageUrl: data.imageUrl,
            expiresAt: data.expiresAt || null,
            createAt: data.createAt
        }
    })
}

export const updateDeal = async (
    id: string,
    title: string,
    shopName: string,
    discountPrice: number,
    quantity: number,
    pickupTime: string
) => {
    const docRef = doc(db, "deals", id)
    await updateDoc(docRef, {
        title,
        shopName,
        discountPrice,
        quantity,
        pickupTime
    })
}

export const updateMyShopDeals = async (shopName: string, city: string, phone: string) => {
    const user = auth.currentUser
    if (!user) return

    const q = query(dealCol, where("userId", "==", user.uid))
    const snapshot = await getDocs(q)

    const jobs = snapshot.docs.map((d) =>
        updateDoc(doc(db, "deals", d.id), {
            shopName,
            city,
            phone
        })
    )
    await Promise.all(jobs)
}

export const deleteDeal = async (id: string) => {
    const docRef = doc(db, "deals", id)
    await deleteDoc(docRef)
}

export const saveReservation = async (deal: any, qty: number = 1, customerName: string = "") => {
    const user = auth.currentUser
    const code = "RD-" + Math.floor(1000 + Math.random() * 9000)

    await addDoc(reserveCol, {
        userId: user?.uid,
        shopOwnerId: deal.userId || "",
        customerName: customerName || user?.displayName || "Customer",
        customerEmail: user?.email || "",
        dealId: deal.id,
        title: deal.title,
        shopName: deal.shopName,
        discountPrice: deal.discountPrice * qty,
        quantity: qty,
        pickupTime: deal.pickupTime,
        city: deal.city,
        imageUrl: deal.imageUrl,
        pickupCode: code,
        expiresAt: deal.expiresAt || null,
        createAt: new Date().toISOString()
    })

    // reduce qty in db for both customer and shop
    if (deal.quantity > 0) {
        const docRef = doc(db, "deals", deal.id)
        const newQty = Math.max(0, deal.quantity - qty)
        await updateDoc(docRef, {
            quantity: newQty
        })
    }

    return code
}

export const getMyReservations = async () => {
    const user = auth.currentUser
    if (!user) return []

    const q = query(reserveCol, where("userId", "==", user?.uid))
    const snapshot = await getDocs(q)

    return snapshot.docs.map((d) => {
        const id = d.id
        const data = d.data()
        return {
            id,
            dealId: data.dealId,
            title: data.title,
            shopName: data.shopName,
            discountPrice: data.discountPrice,
            quantity: data.quantity || 1,
            pickupTime: data.pickupTime,
            city: data.city,
            imageUrl: data.imageUrl,
            pickupCode: data.pickupCode,
            customerName: data.customerName || "Customer",
            expiresAt: data.expiresAt || null,
            createAt: data.createAt
        }
    })
}

export const getShopOrders = async () => {
    const user = auth.currentUser
    if (!user) return []

    const q = query(reserveCol, where("shopOwnerId", "==", user.uid))
    const snapshot = await getDocs(q)

    return snapshot.docs.map((d) => {
        const id = d.id
        const data = d.data()
        return {
            id,
            dealId: data.dealId,
            title: data.title,
            shopName: data.shopName,
            discountPrice: data.discountPrice,
            quantity: data.quantity || 1,
            pickupTime: data.pickupTime,
            city: data.city,
            imageUrl: data.imageUrl,
            pickupCode: data.pickupCode,
            customerName: data.customerName || "Customer",
            customerEmail: data.customerEmail || "",
            expiresAt: data.expiresAt || null,
            createAt: data.createAt
        }
    })
}

export const deleteReservation = async (item: any) => {
    const docRef = doc(db, "reservations", item.id)
    await deleteDoc(docRef)

    // restore packs back to the deal
    if (item.dealId) {
        const dealRef = doc(db, "deals", item.dealId)
        const snap = await getDoc(dealRef)
        if (snap.exists()) {
            const currentQty = snap.data().quantity || 0
            const restoreQty = Number(item.quantity) || 1
            await updateDoc(dealRef, {
                quantity: currentQty + restoreQty
            })
        }
    }
}