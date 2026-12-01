import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDocs,
    query,
    updateDoc,
    where
} from "firebase/firestore"
import { db, auth } from "../config/firebase"

const dealCol = collection(db, "deals")
const reserveCol = collection(db, "reservations")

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
    return snapshot.docs.map((d) => {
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
        quantity
    })
}

export const deleteDeal = async (id: string) => {
    const docRef = doc(db, "deals", id)
    await deleteDoc(docRef)
}

export const saveReservation = async (deal: any) => {
    const user = auth.currentUser
    const code = "RD-" + Math.floor(1000 + Math.random() * 9000)

    await addDoc(reserveCol, {
        userId: user?.uid,
        dealId: deal.id,
        title: deal.title,
        shopName: deal.shopName,
        discountPrice: deal.discountPrice,
        pickupTime: deal.pickupTime,
        city: deal.city,
        imageUrl: deal.imageUrl,
        pickupCode: code,
        createAt: new Date().toISOString()
    })

    // reduce qty by 1
    if (deal.quantity > 0) {
        const docRef = doc(db, "deals", deal.id)
        await updateDoc(docRef, {
            quantity: deal.quantity - 1
        })
    }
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
            pickupTime: data.pickupTime,
            city: data.city,
            imageUrl: data.imageUrl,
            pickupCode: data.pickupCode,
            createAt: data.createAt
        }
    })
}

export const deleteReservation = async (id: string) => {
    const docRef = doc(db, "reservations", id)
    await deleteDoc(docRef)
}