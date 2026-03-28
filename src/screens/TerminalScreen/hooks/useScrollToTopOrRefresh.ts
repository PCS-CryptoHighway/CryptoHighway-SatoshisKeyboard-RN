import { useEffect, useRef, useCallback } from 'react';
import { FlatList, ScrollView } from 'react-native';
import { useTerminalStore } from '../store/terminalStore';

/**
 * useScrollToTopOrRefresh
 *
 * Watches `scrollToTopTrigger` from terminalStore.
 * - If scroll offset > 0 → scrolls to top.
 * - If already at top → calls the provided onRefresh callback (shows spinner).
 */
export const useScrollToTopOrRefresh = (
  listRef: React.RefObject<FlatList | ScrollView | null>,
  onRefresh?: () => void,
) => {
  const scrollToTopTrigger = useTerminalStore(s => s.scrollToTopTrigger);
  const scrollOffsetRef = useRef(0);
  const isFirstMount = useRef(true);

  const handleScroll = useCallback((event: any) => {
    scrollOffsetRef.current = event.nativeEvent.contentOffset.y;
  }, []);

  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }

    if (scrollToTopTrigger === 0) return;

    const isAtTop = scrollOffsetRef.current <= 5;

    if (isAtTop) {
      onRefresh?.();
    } else {
      const ref = listRef.current;
      if (ref) {
        if ('scrollToOffset' in ref) {
          (ref as FlatList).scrollToOffset({ offset: 0, animated: true });
        } else if ('scrollTo' in ref) {
          (ref as ScrollView).scrollTo({ y: 0, animated: true });
        }
      }
    }
  }, [scrollToTopTrigger, listRef, onRefresh]);

  return { handleScroll };
};
