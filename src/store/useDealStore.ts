import { create } from 'zustand';
import { FoodDeal, Reservation } from '../types/deal';
import {
    createDeal,
    createReservation,
    deleteDealById,
    getAllDeals,
    getUserReservations,
    removeReservationById,
    updateDealById,
} from '../services/dealService';

interface DealState {
    deals: FoodDeal[];
    reservations: Reservation[];
    isLoading: boolean;
    error: string | null;
    fetchDeals: () => Promise<void>;
    addDeal: (data: Omit<FoodDeal, 'id' | 'createdAt' | 'status'>) => Promise<boolean>;
    editDeal: (dealId: string, updates: Partial<Omit<FoodDeal, 'id'>>) => Promise<boolean>;
    removeDeal: (dealId: string) => Promise<boolean>;
    fetchReservations: (userId: string) => Promise<void>;
    reserveDeal: (deal: FoodDeal, userId: string) => Promise<Reservation | null>;
    cancelReservation: (reservationId: string) => Promise<void>;
    seedDemoDeals: (userId: string) => Promise<void>;
}

export const useDealStore = create<DealState>((set, get) => ({
    deals: [],
    reservations: [],
    isLoading: false,
    error: null,

    fetchDeals: async () => {
        set({ isLoading: true, error: null });
        try {
            const deals = await getAllDeals();
            set({ deals, isLoading: false });
        } catch (err: any) {
            set({ error: err?.message || 'Failed to load deals', isLoading: false });
        }
    },

    addDeal: async (data) => {
        set({ isLoading: true, error: null });
        try {
            const newDeal = await createDeal(data);
            set({ deals: [newDeal, ...get().deals], isLoading: false });
            return true;
        } catch (err: any) {
            set({ error: err?.message || 'Failed to post deal', isLoading: false });
            return false;
        }
    },

    editDeal: async (dealId, updates) => {
        set({ isLoading: true, error: null });
        try {
            await updateDealById(dealId, updates);
            set({
                deals: get().deals.map((d) => (d.id === dealId ? { ...d, ...updates } : d)),
                isLoading: false,
            });
            return true;
        } catch (err: any) {
            set({ error: err?.message || 'Failed to update deal', isLoading: false });
            return false;
        }
    },

    removeDeal: async (dealId) => {
        set({ isLoading: true, error: null });
        try {
            await deleteDealById(dealId);
            set({
                deals: get().deals.filter((d) => d.id !== dealId),
                isLoading: false,
            });
            return true;
        } catch (err: any) {
            set({ error: err?.message || 'Failed to delete deal', isLoading: false });
            return false;
        }
    },

    fetchReservations: async (userId) => {
        set({ isLoading: true, error: null });
        try {
            const reservations = await getUserReservations(userId);
            set({ reservations, isLoading: false });
        } catch (err: any) {
            set({ error: err?.message || 'Failed to load reservations', isLoading: false });
        }
    },

    reserveDeal: async (deal, userId) => {
        set({ isLoading: true, error: null });
        try {
            const res = await createReservation(deal, userId);
            const newQty = Math.max(0, deal.quantity - 1);
            set({
                reservations: [res, ...get().reservations],
                deals: get().deals.map((d) =>
                    d.id === deal.id
                        ? { ...d, quantity: newQty, status: newQty === 0 ? 'sold_out' : 'available' }
                        : d
                ),
                isLoading: false,
            });
            return res;
        } catch (err: any) {
            set({ error: err?.message || 'Failed to reserve deal', isLoading: false });
            return null;
        }
    },

    cancelReservation: async (reservationId) => {
        try {
            await removeReservationById(reservationId);
            set({
                reservations: get().reservations.filter((r) => r.id !== reservationId),
            });
        } catch (err: any) {
            set({ error: err?.message || 'Failed to cancel reservation' });
        }
    },

    // add sample sri lankan food deals for demo
    seedDemoDeals: async (userId) => {
        set({ isLoading: true });
        const samples: Omit<FoodDeal, 'id' | 'createdAt' | 'status'>[] = [
            {
                title: 'Evening Pastry & Croissant Surprise Box',
                shopName: 'The Fab Ceylon',
                description: 'Assorted fresh butter croissants, chicken patties, and eclairs baked today.',
                category: 'Bakery',
                originalPrice: 1800,
                discountPrice: 750,
                quantity: 5,
                pickupTime: '7:00 PM - 9:30 PM',
                city: 'Colombo 03',
                phone: '0771234567',
                imageUrl:
                    'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
                userId,
            },
            {
                title: ' Seafood Fried Rice & Devilled Chicken Pack',
                shopName: 'Green Cabin',
                description: 'Fresh dinner surplus pack with large portion fried rice and devilled chicken.',
                category: 'Rice & Curry',
                originalPrice: 2200,
                discountPrice: 990,
                quantity: 4,
                pickupTime: '8:00 PM - 10:00 PM',
                city: 'Panadura',
                phone: '0719876543',
                imageUrl:
                    'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80',
                userId,
            },
            {
                title: 'Artisan Donuts & Iced Latte Combo',
                shopName: 'Barista Cafe',
                description: 'Box of 4 glazed chocolate donuts and cold brew coffee pack.',
                category: 'Cafe & Snacks',
                originalPrice: 1600,
                discountPrice: 680,
                quantity: 6,
                pickupTime: '6:30 PM - 9:00 PM',
                city: 'Galle',
                phone: '0765554433',
                imageUrl:
                    'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=800&q=80',
                userId,
            },
        ];

        try {
            for (const item of samples) {
                await createDeal(item);
            }
            const deals = await getAllDeals();
            set({ deals, isLoading: false });
        } catch {
            set({ isLoading: false });
        }
    },
}));