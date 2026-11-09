import React from 'react';
import { TouchableOpacity, StyleSheet, View } from 'react-native';
import Electric from '../../assets/icons/electric.svg';
import { useLFAStore } from '../../store/LFA/LFAStore';
import { moderateScale, dokunmaPayi } from '../../utils/metrics';

const BUTTON_SIZE = moderateScale(40);

/**
 * ⚡ Ultimate — combo SUNUCUDA tüketilir ve P1X olarak cüzdana yazılır
 * (`lfa:action` Ultimate → `lfa:state_update.p1xEarned`). İstemci tutar
 * hesaplamaz; pencere 1,9 sn (son Normal/Dash'ten sonra), iOS `sendUltimate` ikizi.
 */
const ClaimButton = () => {
  const canUltimate = useLFAStore(state => state.canUltimate);
  const sendUltimate = useLFAStore(state => state.sendUltimate);

  return (
    <View style={styles.wrapper}>
      <TouchableOpacity
        hitSlop={dokunmaPayi(41, 41)}
        onPress={sendUltimate}
        disabled={!canUltimate}
        accessibilityRole="button"
        accessibilityState={{ disabled: !canUltimate }}
        activeOpacity={0.7}
        style={[styles.container, !canUltimate && styles.disabled]}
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
  disabled: {
    opacity: 0.45,
  },
});

export default ClaimButton;
