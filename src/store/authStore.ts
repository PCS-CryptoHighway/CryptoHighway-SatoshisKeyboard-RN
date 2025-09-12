import { FirebaseAuthTypes } from '@react-native-firebase/auth';
import { create } from 'zustand';

type AuthState = {
  user: FirebaseAuthTypes.User | null;
  isAuthenticated: boolean;
  setAuthenticated: (v: boolean) => void;
  setUser: (user: FirebaseAuthTypes.User) => void;
  clearUser: () => void;
};

export const useAuthStore = create<AuthState>(set => ({
  user: null,
  isAuthenticated: false,
  setAuthenticated: (v: boolean) => {
    set({ isAuthenticated: v });
  },
  setUser: u => set({ user: u }),
  clearUser: () => set({ user: null }),
}));
