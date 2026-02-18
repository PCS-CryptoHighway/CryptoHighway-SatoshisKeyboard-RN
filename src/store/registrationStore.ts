import { create } from 'zustand';

interface RegistrationState {
  email: string;
  name: string;
  username: string;
  password: string;
  avatarUrl: string;
  setEmail: (email: string) => void;
  setName: (name: string) => void;
  setUsername: (username: string) => void;
  setPassword: (password: string) => void;
  setAvatarUrl: (avatarUrl: string) => void;
  clear: () => void;
}

export const useRegistrationStore = create<RegistrationState>(set => ({
  email: '',
  name: '',
  username: '',
  password: '',
  avatarUrl: '',
  setEmail: email => set({ email }),
  setName: name => set({ name }),
  setUsername: username => set({ username }),
  setPassword: password => set({ password }),
  setAvatarUrl: avatarUrl => set({ avatarUrl }),
  clear: () => set({ email: '', name: '', username: '', password: '', avatarUrl: '' }),
}));
