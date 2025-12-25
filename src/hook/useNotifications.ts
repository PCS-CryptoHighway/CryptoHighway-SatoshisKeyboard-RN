import { create } from 'zustand';
import { useAuthStore } from '../store/authStore';
import {
  getUnreadCount,
  markAllAsRead,
  markOneAsRead,
} from '../services/notification/notification.service';
import { useCallback, useEffect } from 'react';

// Global state using Zustand to share badge count across components
interface NotificationState {
  unreadCount: number;
  setUnreadCount: (count: number) => void;
  decrementUnreadCount: () => void;
  clearUnreadCount: () => void;
}

const useNotificationStore = create<NotificationState>(set => ({
  unreadCount: 0,
  setUnreadCount: count => set({ unreadCount: count }),
  decrementUnreadCount: () =>
    set(state => ({ unreadCount: Math.max(0, state.unreadCount - 1) })),
  clearUnreadCount: () => set({ unreadCount: 0 }),
}));

export const useNotifications = () => {
  const { user } = useAuthStore();
  const { unreadCount, setUnreadCount, decrementUnreadCount, clearUnreadCount } =
    useNotificationStore();

  const fetchUnreadCount = useCallback(async () => {
    if (!user?.uid) return;
    try {
      const count = await getUnreadCount(user.uid);
      setUnreadCount(count);
    } catch (error) {
      console.error('Failed to fetch unread count:', error);
    }
  }, [user?.uid, setUnreadCount]);

  // Handle Mark All Read
  const handleMarkAllRead = useCallback(async () => {
    if (!user?.uid) return;
    try {
      // Optimistically clear the badge
      clearUnreadCount();
      await markAllAsRead(user.uid);
    } catch (error) {
      console.error('Failed to mark all as read:', error);
      // Revert if needed? For now, we assume success or retry next fetch
    }
  }, [user?.uid, clearUnreadCount]);

  // Handle Mark One Read
  const handleMarkOneRead = useCallback(
    async (notificationId: string) => {
      if (!user?.uid) return;
      try {
        await markOneAsRead(user.uid, notificationId);
        // We don't necessarily decrement here because the user might
        // have already "seen" it on the screen, but we could decrement
        // if we want the badge to update instantly.
        // User request: "elitle yenilediğinde mi yazdın eliyle kendisi yenilediğinden bahsetmiştim"
        // Implies: list display stays same, but maybe badge could update?
        // Actually, usually opening the notification item implies badge count goes down.
        // Let's decrement for accuracy of "unread count" in badge.
        decrementUnreadCount();
      } catch (error) {
        console.error('Failed to mark notification as read:', error);
      }
    },
    [user?.uid, decrementUnreadCount],
  );

  // Initial fetch on mount if user exists
  useEffect(() => {
    fetchUnreadCount();
  }, [fetchUnreadCount]);

  return {
    unreadCount,
    fetchUnreadCount,
    markAllAsRead: handleMarkAllRead,
    markOneAsRead: handleMarkOneRead,
  };
};
