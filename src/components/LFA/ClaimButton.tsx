import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import Electric from '../../assets/icons/electric.svg';
import { useLFAStore } from '../../store/LFA/LFAStore';
import { moderateScale } from '../../utils/metrics';
import { formatNumberShort } from '../../utils/price';
import MaskedView from '@react-native-masked-view/masked-view';
import LinearGradient from 'react-native-linear-gradient';
import { useLFAClaim } from '../../hook/LFA/lfa.hook';

const BUTTON_SIZE = moderateScale(40);

const ClaimButton = () => {
  const combo = useLFAStore(state => state.combo);
  const claim = useLFAStore(state => state.claim);
  const { mutate: claimMutation } = useLFAClaim();

  const gradientColors = ['#FF8904', '#FFB900', '#FF8904'];
  const gradientLocations = [0, 0.5, 1];

  const handleClaim = () => {
    if (combo <= 0) return;

    claimMutation({ combo });
    claim();
  };

  return (
    <View style={styles.wrapper}>
      <TouchableOpacity
        onPress={handleClaim}
        activeOpacity={0.7}
        style={styles.container}
      >
        <Electric width={moderateScale(24)} height={moderateScale(24)} />
        {combo > 0 && (
          <MaskedView
            style={styles.maskedViewContainer}
            maskElement={
              <View style={styles.maskWrapper}>
                <Text style={styles.comboText}>{formatNumberShort(combo)}x</Text>
              </View>
            }
          >
            <LinearGradient
              colors={gradientColors}
              locations={gradientLocations}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{ flex: 1 }}
            />
          </MaskedView>
        )}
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
  maskedViewContainer: {
    position: 'absolute',
    zIndex: 999,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  maskWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  comboText: {
    fontSize: moderateScale(8),
    fontFamily: 'DMSans-Bold',
  },
  gradient: {
    flex: 1,
  },
});

export default ClaimButton;
