import { create } from 'zustand';
import { User } from 'firebase/auth';
import {
    getAuthErrorMessage,
    loginUser,
    logoutUser,
    registerUser,
} from '../services/authService';

interface AuthState {
    user: User | null;
    isLoading: boolean;
    isAuthReady: boolean;
    error: string | null;
    setUser: (user: User | null) => void;
    setAuthReady: (ready: boolean) => void;
    login: (email: string, password: string) => Promise<boolean>;
    register: (name: string, email: string, password: string) => Promise<boolean>;
    logout: () => Promise<void>;
    clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    isLoading: false,
    isAuthReady: false,
    error: null,

    setUser: (user) => set({ user }),
    setAuthReady: (isAuthReady) => set({ isAuthReady }),
    clearError: () => set({ error: null }),

    login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
            const user = await loginUser(email, password);
            set({ user, isLoading: false });
            return true;
        } catch (err) {
            set({ error: getAuthErrorMessage(err), isLoading: false });
            return false;
        }
    },

    register: async (name, email, password) => {
        set({ isLoading: true, error: null });
        try {
            const user = await registerUser(name, email, password);
            set({ user, isLoading: false });
            return true;
        } catch (err) {
            set({ error: getAuthErrorMessage(err), isLoading: false });
            return false;
        }
    },

    logout: async () => {
        set({ isLoading: true, error: null });
        try {
            await logoutUser();
            set({ user: null, isLoading: false });
        } catch (err) {
            set({ error: getAuthErrorMessage(err), isLoading: false });
        }
    },
}));