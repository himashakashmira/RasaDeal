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
    imageUrl: string
) => {
    const user = auth.currentUser

    await addDoc(dealCol, {
        userId: user?.uid,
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
        createAt: new Date().toISOString()
    })
}

export const getAllDeals = async () => {
    const snapshot = await getDocs(dealCol)
    const list = snapshot.docs.map((d) => {
        const id = d.id
        const data = d.data()
        return {
            id,
            userId: data.userId,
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
            createAt: data.createAt
        }
    })

    return list.sort((a: any, b: any) => (b.createAt || "").localeCompare(a.createAt || ""))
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

export const deleteDeal = async (id: string) => {
    const docRef = doc(db, "deals", id)
    await deleteDoc(docRef)
}

export const saveReservation = async (deal: any, qty: number = 1) => {
    const user = auth.currentUser
    const code = "RD-" + Math.floor(1000 + Math.random() * 9000)

    await addDoc(reserveCol, {
        userId: user?.uid,
        dealId: deal.id,
        title: deal.title,
        shopName: deal.shopName,
        discountPrice: deal.discountPrice * qty,
        quantity: qty,
        pickupTime: deal.pickupTime,
        city: deal.city,
        imageUrl: deal.imageUrl,
        pickupCode: code,
        createAt: new Date().toISOString()
    })

    // reduce qty by selected amount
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

    const list = snapshot.docs.map((d) => {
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
            createAt: data.createAt
        }
    })

    return list.sort((a: any, b: any) => (b.createAt || "").localeCompare(a.createAt || ""))
}

export const deleteReservation = async (id: string) => {
    const docRef = doc(db, "reservations", id)
    await deleteDoc(docRef)
}