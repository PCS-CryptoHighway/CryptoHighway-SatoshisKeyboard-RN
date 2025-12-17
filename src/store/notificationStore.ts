import { create } from 'zustand';

export interface NotificationData {
  title: string;
  body?: string;
  onPress?: () => void;
  type?: 'default' | 'success' | 'error';
  duration?: number;
}

interface NotificationState {
  isVisible: boolean;
  data: NotificationData | null;
  showNotification: (data: NotificationData) => void;
  hideNotification: () => void;
  timerRef: ReturnType<typeof setTimeout> | null;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  isVisible: false,
  data: null,
  timerRef: null,

  showNotification: (data: NotificationData) => {
    const { timerRef } = get();
    if (timerRef) clearTimeout(timerRef);
    set({
      isVisible: true,
      data,
    });
    const newTimer = setTimeout(() => {
      get().hideNotification();
    }, data.duration || 4000);

    set({ timerRef: newTimer });
  },

  hideNotification: () => {
    const { timerRef } = get();
    if (timerRef) clearTimeout(timerRef);
    set({ isVisible: false, timerRef: null });
    setTimeout(() => {
      set({ data: null });
    }, 500);
  },
}));
