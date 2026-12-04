import { create } from "zustand"
import { getAllDeals, getMyReservations, getMyShop } from "../services/dealService"

export const useDealStore = create<any>((set) => ({
    deals: [],
    reservations: [],
    myShop: null,
    loading: false,
    error: null,

    fetchDeals: async () => {
        try {
            set({ loading: true, error: null })
            const res = await getAllDeals()
            set({ deals: res })
        } catch (err) {
            console.error(err)
            set({ error: "Failed to load food deals." })
        } finally {
            set({ loading: false })
        }
    },

    fetchReservations: async () => {
        try {
            set({ loading: true, error: null })
            const res = await getMyReservations()
            set({ reservations: res })
        } catch (err) {
            console.error(err)
            set({ error: "Failed to load reservations." })
        } finally {
            set({ loading: false })
        }
    },

    fetchMyShop: async () => {
        try {
            const shop = await getMyShop()
            set({ myShop: shop })
        } catch (err) {
            console.error(err)
            set({ myShop: null })
        }
    }
}))