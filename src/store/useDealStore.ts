import { create } from "zustand"
import { getAllDeals, getMyReservations } from "../services/dealService"

export const useDealStore = create<any>((set) => ({
    deals: [],
    reservations: [],
    loading: false,

    fetchDeals: async () => {
        try {
            set({ loading: true })
            const res = await getAllDeals()
            set({ deals: res })
        } catch (err) {
            console.error(err)
        } finally {
            set({ loading: false })
        }
    },

    fetchReservations: async () => {
        try {
            set({ loading: true })
            const res = await getMyReservations()
            set({ reservations: res })
        } catch (err) {
            console.error(err)
        } finally {
            set({ loading: false })
        }
    }
}))