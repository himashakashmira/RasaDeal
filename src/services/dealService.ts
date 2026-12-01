import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDocs,
    query,
    updateDoc,
    where,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { FoodDeal, Reservation } from '../types/deal';

const dealsCol = collection(db, 'deals');
const reservationsCol = collection(db, 'reservations');

// get all food deals
export const getAllDeals = async (): Promise<FoodDeal[]> => {
    const snapshot = await getDocs(dealsCol);
    const list = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<FoodDeal, 'id'>),
    }));
    return list.sort((a, b) => b.createdAt - a.createdAt);
};

// create new food deal
export const createDeal = async (
    dealData: Omit<FoodDeal, 'id' | 'createdAt' | 'status'>
): Promise<FoodDeal> => {
    const payload = {
        ...dealData,
        status: 'available' as const,
        createdAt: Date.now(),
    };
    const docRef = await addDoc(dealsCol, payload);
    return { id: docRef.id, ...payload };
};

// update deal details
export const updateDealById = async (
    dealId: string,
    updates: Partial<Omit<FoodDeal, 'id'>>
): Promise<void> => {
    const ref = doc(db, 'deals', dealId);
    await updateDoc(ref, updates);
};

// delete deal
export const deleteDealById = async (dealId: string): Promise<void> => {
    const ref = doc(db, 'deals', dealId);
    await deleteDoc(ref);
};

// reserve a food pack
export const createReservation = async (
    deal: FoodDeal,
    userId: string
): Promise<Reservation> => {
    const code = 'RD-' + Math.floor(1000 + Math.random() * 9000);
    const payload: Omit<Reservation, 'id'> = {
        dealId: deal.id,
        dealTitle: deal.title,
        shopName: deal.shopName,
        discountPrice: deal.discountPrice,
        pickupTime: deal.pickupTime,
        city: deal.city,
        imageUrl: deal.imageUrl,
        pickupCode: code,
        userId,
        status: 'reserved',
        createdAt: Date.now(),
    };

    const docRef = await addDoc(reservationsCol, payload);

    // reduce deal quantity by 1
    const newQty = Math.max(0, deal.quantity - 1);
    await updateDealById(deal.id, {
        quantity: newQty,
        status: newQty === 0 ? 'sold_out' : 'available',
    });

    return { id: docRef.id, ...payload };
};

// get user reservations
export const getUserReservations = async (userId: string): Promise<Reservation[]> => {
    const q = query(reservationsCol, where('userId', '==', userId));
    const snapshot = await getDocs(q);
    const list = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Reservation, 'id'>),
    }));
    return list.sort((a, b) => b.createdAt - a.createdAt);
};

// cancel reservation
export const removeReservationById = async (reservationId: string): Promise<void> => {
    const ref = doc(db, 'reservations', reservationId);
    await deleteDoc(ref);
};