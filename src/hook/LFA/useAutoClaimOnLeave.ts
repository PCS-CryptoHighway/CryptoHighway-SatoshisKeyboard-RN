import { useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useLFAClaim } from './lfa.hook';

type Options = {
  getCombo: () => number;
};

/**
 * Auto-claims the current combo when the user navigates away
 * from the LFA screen or backgrounds the app.
 * Uses fire-and-forget to avoid blocking navigation.
 */
export const useAutoClaimOnLeave = ({ getCombo }: Options) => {
  const { mutate: claim } = useLFAClaim();
  const claimedRef = useRef(false);
  const navigation = useNavigation();

  const tryAutoClaim = () => {
    if (claimedRef.current) return;
    const combo = getCombo();
    if (combo > 0) {
      claimedRef.current = true;
      claim({ combo });
    }
  };

  // Reset claimed flag when component mounts (new session)
  useEffect(() => {
    claimedRef.current = false;
  }, []);

  // Auto-claim on navigation away
  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', () => {
      tryAutoClaim();
    });
    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigation]);

  // Auto-claim on app background
  useEffect(() => {
    const handleAppState = (nextState: AppStateStatus) => {
      if (nextState === 'background' || nextState === 'inactive') {
        tryAutoClaim();
      }
      if (nextState === 'active') {
        // Reset so future background triggers can claim again
        claimedRef.current = false;
      }
    };

    const subscription = AppState.addEventListener('change', handleAppState);
    return () => subscription.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
};
