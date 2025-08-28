import { FirebaseAuthTypes } from '@react-native-firebase/auth';
import { create } from 'zustand';

type AuthState = {
  user: FirebaseAuthTypes.User | null;
  setUser: (user: FirebaseAuthTypes.User) => void;
  clearUser: () => void;
};

export const useAuthStore = create<AuthState>(set => ({
  user: null,
  setUser: u => set({ user: u }),
  clearUser: () => set({ user: null }),
}));
