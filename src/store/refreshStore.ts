// src/store/refreshStore.ts
// Sayfa yenileme event sistemi
import { create } from 'zustand';
import { useEffect, useCallback } from 'react';
import {
  refreshScreenData,
  SCREEN_QUERY_KEYS,
  queryClient,
} from '../providers/QueryProvider';

type RefreshCallback = () => void | Promise<void>;

type RefreshState = {
  // Her ekran için callback kayıt sistemi
  callbacks: Record<string, RefreshCallback | null>;
  // Eşzamanlı çağrıları önlemek için refresh durumları
  refreshing: Record<string, boolean>;
  // Callback kaydet
  registerRefresh: (screenName: string, callback: RefreshCallback) => void;
  // Callback kaldır
  unregisterRefresh: (screenName: string) => void;
  // Refresh tetikle
  triggerRefresh: (screenName: string) => Promise<void>;
};

// İlgili query'ler hâlihazırda fetch ediliyorsa tetiklemeyi atla
const isScreenFetching = (screenName: string) => {
  const queryKeys = SCREEN_QUERY_KEYS[screenName];
  if (!queryKeys) return false;
  return queryKeys.some(key => queryClient.isFetching({ queryKey: key }) > 0);
};

export const useRefreshStore = create<RefreshState>((set, get) => ({
  callbacks: {},
  refreshing: {},

  registerRefresh: (screenName, callback) => {
    set(state => ({
      callbacks: {
        ...state.callbacks,
        [screenName]: callback,
      },
    }));
  },

  unregisterRefresh: screenName => {
    set(state => ({
      callbacks: Object.fromEntries(
        Object.entries(state.callbacks).filter(([key]) => key !== screenName),
      ),
      refreshing: Object.fromEntries(
        Object.entries(state.refreshing).filter(([key]) => key !== screenName),
      ),
    }));
  },

  triggerRefresh: async screenName => {
    const state = get();
    const isAlreadyRefreshing = state.refreshing[screenName];
    if (isAlreadyRefreshing) {
      console.debug('[RefreshStore] Skip refresh (already running):', {
        screenName,
      });
      return;
    }

    if (isScreenFetching(screenName)) {
      console.debug('[RefreshStore] Skip refresh (queries loading):', {
        screenName,
      });
      return;
    }

    const callback = get().callbacks[screenName];
    set(state => ({
      refreshing: {
        ...state.refreshing,
        [screenName]: true,
      },
    }));

    try {
      if (callback) {
        await callback();
      } else {
        // Callback yoksa sadece data refresh yap
        await Promise.resolve(refreshScreenData(screenName));
      }
    } catch (e) {
      console.debug('[RefreshStore] triggerRefresh failed:', e);
    } finally {
      set(state => ({
        refreshing: {
          ...state.refreshing,
          [screenName]: false,
        },
      }));
    }
  },
}));

// Global trigger fonksiyonu - navigation'dan çağırmak için
export const triggerFullRefresh = (screenName: string) => {
  const state = useRefreshStore.getState();
  console.debug('[RefreshStore] triggerFullRefresh called:', {
    screenName,
    hasCallback: !!state.callbacks[screenName],
    registeredScreens: Object.keys(state.callbacks).filter(
      k => state.callbacks[k] !== null,
    ),
  });
  state.triggerRefresh(screenName);
};

// Scrollable ref tipi - tüm scroll component'lerini destekle
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ScrollableRef = any;

// Scroll to top helper - farklı scroll tiplerini destekler
const scrollToTop = (scrollRef: ScrollableRef) => {
  if (!scrollRef) return;

  try {
    // 0. Custom scrollToTop metodu varsa onu kullan (TradeListHandle gibi)
    if (typeof scrollRef.scrollToTop === 'function') {
      scrollRef.scrollToTop();
      return;
    }

    // 1. FlatList için scrollToOffset
    if (typeof scrollRef.scrollToOffset === 'function') {
      scrollRef.scrollToOffset({ offset: 0, animated: true });
      return;
    }

    // 2. ScrollView için scrollTo
    if (typeof scrollRef.scrollTo === 'function') {
      scrollRef.scrollTo({ y: 0, animated: true });
      return;
    }

    // 3. SectionList için - önce getScrollResponder dene
    if (typeof scrollRef.getScrollResponder === 'function') {
      const responder = scrollRef.getScrollResponder();
      if (responder && typeof responder.scrollTo === 'function') {
        responder.scrollTo({ y: 0, animated: true });
        return;
      }
    }

    // 4. SectionList için scrollToLocation (boş liste için çalışmayabilir)
    if (typeof scrollRef.scrollToLocation === 'function') {
      scrollRef.scrollToLocation({
        sectionIndex: 0,
        itemIndex: 0,
        animated: true,
        viewOffset: 0,
        viewPosition: 0,
      });
    }
  } catch (e) {
    console.debug('scrollToTop failed:', e);
  }
};

// Helper hook - ekranlarda kullanmak için
export const useScreenRefresh = <T = any>(
  screenName: string,
  scrollRef?: React.RefObject<T>,
) => {
  const { registerRefresh, unregisterRefresh } = useRefreshStore();

  const handleRefresh = useCallback(() => {
    console.debug('[RefreshStore] handleRefresh called for:', screenName, {
      hasScrollRef: !!scrollRef?.current,
    });

    // 1. Scroll to top
    if (scrollRef?.current) {
      scrollToTop(scrollRef.current);
    }

    // 2. React-query verilerini yenile
    refreshScreenData(screenName);
  }, [screenName, scrollRef]);

  useEffect(() => {
    console.debug(
      '[RefreshStore] Registering refresh callback for:',
      screenName,
    );
    registerRefresh(screenName, handleRefresh);
    return () => {
      console.debug(
        '[RefreshStore] Unregistering refresh callback for:',
        screenName,
      );
      unregisterRefresh(screenName);
    };
  }, [screenName, handleRefresh, registerRefresh, unregisterRefresh]);

  return handleRefresh;
};
