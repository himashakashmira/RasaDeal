import { create } from "zustand"
import {
    getAuthErrorMessage,
    getUserProfile,
    loginUser,
    logoutUser,
    registerUser,
    resetUserPassword
} from "../services/authService"
import { sendNotify } from "../services/notifyService"

export const useAuthStore = create<any>((set) => ({
    user: null,
    profile: null,
    isLoading: false,
    isAuthReady: false,
    error: null,

    setUser: (user: any) => set({ user }),
    setProfile: (profile: any) => set({ profile }),
    setAuthReady: (isAuthReady: boolean) => set({ isAuthReady }),
    clearError: () => set({ error: null }),

    fetchProfile: async () => {
        try {
            const data = await getUserProfile()
            if (data) set({ profile: data })
        } catch (err) {
            console.log(err)
        }
    },

    login: async (email: string, password: string) => {
        set({ isLoading: true, error: null })
        try {
            const user = await loginUser(email, password)
            const data = await getUserProfile()
            set({ user, profile: data, isLoading: false })
            sendNotify("Welcome Back! 👋", "You signed in to RasaDeal.")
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
            set({ user, profile: { name: name.trim(), phone: "" }, isLoading: false })
            sendNotify("Welcome to RasaDeal! 🎉", "Account created successfully.")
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
            sendNotify("Password Reset Sent 📧", "Check your email inbox to reset password.")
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
            set({ user: null, profile: null, isLoading: false })
        } catch (err) {
            set({ error: getAuthErrorMessage(err), isLoading: false })
        }
    }
}))