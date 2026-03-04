import React from 'react';
import { TouchableOpacity, StyleSheet, View } from 'react-native';
import Electric from '../../assets/icons/electric.svg';
import { useLFAStore } from '../../store/LFA/LFAStore';
import { moderateScale } from '../../utils/metrics';
import { useLFAClaim } from '../../hook/LFA/lfa.hook';

const BUTTON_SIZE = moderateScale(40);

const ClaimButton = () => {
  const combo = useLFAStore(state => state.combo);
  const { mutate: claimMutation } = useLFAClaim();

  const handleClaim = () => {
    if (combo <= 0) return;
    // useLFAClaim içinde store.claim() çağrılır; combo hesaplanır ve sıfırlanır
    claimMutation({ combo });
  };

  return (
    <View style={styles.wrapper}>
      <TouchableOpacity
        onPress={handleClaim}
        activeOpacity={0.7}
        style={styles.container}
      >
        <Electric width={moderateScale(22)} height={moderateScale(22)} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default ClaimButton;
