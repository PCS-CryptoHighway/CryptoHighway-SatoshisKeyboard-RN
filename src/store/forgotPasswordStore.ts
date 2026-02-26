import { create } from 'zustand';

interface ForgotPasswordState {
  email: string;
  resetToken: string;
  setEmail: (email: string) => void;
  setResetToken: (resetToken: string) => void;
  clear: () => void;
}

export const useForgotPasswordStore = create<ForgotPasswordState>(set => ({
  email: '',
  resetToken: '',
  setEmail: email => set({ email }),
  setResetToken: resetToken => set({ resetToken }),
  clear: () => set({ email: '', resetToken: '' }),
}));
