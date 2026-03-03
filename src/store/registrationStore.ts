import { create } from 'zustand';

interface RegistrationState {
  email: string;
  name: string;
  username: string;
  password: string;
  avatarUrl: string;
  isSocial: boolean;
  socialProvider?: 'google' | 'apple';
  setEmail: (email: string) => void;
  setName: (name: string) => void;
  setUsername: (username: string) => void;
  setPassword: (password: string) => void;
  setIsSocial: (isSocial: boolean, provider?: 'google' | 'apple') => void;
  setAvatarUrl: (avatarUrl: string) => void;
  setPartialData: (data: Partial<Omit<RegistrationState, 'setPartialData' | 'setEmail' | 'setName' | 'setUsername' | 'setPassword' | 'setAvatarUrl' | 'clear' | 'setIsSocial'>>) => void;
  clear: () => void;
}

export const useRegistrationStore = create<RegistrationState>(set => ({
  email: '',
  name: '',
  username: '',
  password: '',
  avatarUrl: '',
  isSocial: false,
  socialProvider: undefined,
  setEmail: email => set({ email }),
  setName: name => set({ name }),
  setUsername: username => set({ username }),
  setPassword: password => set({ password }),
  setIsSocial: (isSocial, provider) => set({ isSocial, socialProvider: provider }),
  setAvatarUrl: avatarUrl => set({ avatarUrl }),
  setPartialData: data => set(state => ({ ...state, ...data })),
  clear: () => set({ email: '', name: '', username: '', password: '', avatarUrl: '', isSocial: false, socialProvider: undefined }),
}));
