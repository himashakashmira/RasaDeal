import { create } from "zustand"
import {
    getAuthErrorMessage,
    loginUser,
    logoutUser,
    registerUser,
    resetUserPassword
} from "../services/authService"
import { sendNotify } from "../services/notifyService"

export const useAuthStore = create<any>((set) => ({
    user: null,
    isLoading: false,
    isAuthReady: false,
    error: null,

    setUser: (user: any) => set({ user }),
    setAuthReady: (isAuthReady: boolean) => set({ isAuthReady }),
    clearError: () => set({ error: null }),

    login: async (email: string, password: string) => {
        set({ isLoading: true, error: null })
        try {
            const user = await loginUser(email, password)
            set({ user, isLoading: false })
            await sendNotify("Welcome Back! 👋", "You signed in to RasaDeal.")
            return true
        } catch (err) {
            set({ error: getAuthErrorMessage(err), isLoading: false })
            return false
        }
    },

    register: async (name: string, email: string, password: string) => {
        set({ isLoading: true, error: null })
        try {
            const user = await registerUser(name, email, password)
            set({ user, isLoading: false })
            await sendNotify("Welcome to RasaDeal! 🎉", "Account created successfully.")
            return true
        } catch (err) {
            set({ error: getAuthErrorMessage(err), isLoading: false })
            return false
        }
    },

    resetPassword: async (email: string) => {
        set({ isLoading: true, error: null })
        try {
            await resetUserPassword(email)
            set({ isLoading: false })
            await sendNotify("Password Reset Sent 📧", "Check your email inbox to reset password.")
            return true
        } catch (err) {
            set({ error: getAuthErrorMessage(err), isLoading: false })
            return false
        }
    },

    logout: async () => {
        set({ isLoading: true, error: null })
        try {
            await logoutUser()
            set({ user: null, isLoading: false })
        } catch (err) {
            set({ error: getAuthErrorMessage(err), isLoading: false })
        }
    }
}))