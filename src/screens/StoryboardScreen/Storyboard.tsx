// src/screens/Storyboard/index.tsx
import React, { useEffect } from 'react';
import { StyleSheet, View, Image } from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import { IMAGES } from '../../constants/images';
import Spacer from '../../components/Spacer';
import { scheduleOnRN } from 'react-native-worklets';

const W1 = horizontalScale(175.58);
const H1 = verticalScale(159);
const W2 = horizontalScale(175.58);
const H2 = verticalScale(159);
const GAP = horizontalScale(8);
const WPAIR = W1 + W2 + GAP;

const W3 = horizontalScale(352);
const H3 = verticalScale(141);

const W4 = horizontalScale(360);
const H4 = verticalScale(290);

const SLIDE_IN_OFFSET = horizontalScale(220);
const DELTA = (W1 + GAP) / 2;

const D1 = 500;
const D2 = 650;
const D3 = 500;
const D4 = 500;
const DELAY_BETWEEN = 120;

type StoryboardProps = {
  onSequenceEnd?: () => void; // <-- eklendi
};

const Storyboard: React.FC<StoryboardProps> = ({ onSequenceEnd }) => {
  const img1Opacity = useSharedValue(0);
  const img1Tx = useSharedValue(0);

  const img2Opacity = useSharedValue(0);
  const img2Tx = useSharedValue(DELTA + SLIDE_IN_OFFSET);

  const img3Opacity = useSharedValue(0);
  const img3Ty = useSharedValue(verticalScale(40));

  const img4Opacity = useSharedValue(0);
  const img4Ty = useSharedValue(verticalScale(40));

  const doneCalled = useSharedValue(false);

  useEffect(() => {
    img1Opacity.value = withTiming(
      1,
      { duration: D1, easing: Easing.out(Easing.cubic) },
      () => {
        img1Tx.value = withTiming(-DELTA, {
          duration: D2,
          easing: Easing.out(Easing.cubic),
        });
        img2Opacity.value = withDelay(
          80,
          withTiming(1, { duration: 250, easing: Easing.out(Easing.cubic) }),
        );
        img2Tx.value = withTiming(DELTA, {
          duration: D2,
          easing: Easing.out(Easing.cubic),
        });

        img3Opacity.value = withDelay(
          D2 + DELAY_BETWEEN,
          withTiming(1, { duration: 350, easing: Easing.out(Easing.cubic) }),
        );
        img3Ty.value = withDelay(
          D2 + DELAY_BETWEEN,
          withTiming(0, { duration: D3, easing: Easing.out(Easing.cubic) }),
        );

        // 4. görsel bitince sequence tamam —> onSequenceEnd()
        img4Opacity.value = withDelay(
          D2 + DELAY_BETWEEN + D3 + DELAY_BETWEEN,
          withTiming(1, { duration: 350, easing: Easing.out(Easing.cubic) }),
        );
        img4Ty.value = withDelay(
          D2 + DELAY_BETWEEN + D3 + DELAY_BETWEEN,
          withTiming(
            0,
            { duration: D4, easing: Easing.out(Easing.cubic) },
            finished => {
              if (finished && onSequenceEnd && !doneCalled.value) {
                doneCalled.value = true;
                scheduleOnRN(onSequenceEnd); // <- JS tarafına dön
              }
            },
          ),
        );
      },
    );
  }, [
    img1Opacity,
    img1Tx,
    img2Opacity,
    img2Tx,
    img3Opacity,
    img3Ty,
    img4Opacity,
    img4Ty,
    onSequenceEnd,
    doneCalled,
  ]);

  const img1Style = useAnimatedStyle(() => ({
    opacity: img1Opacity.value,
    transform: [{ translateX: img1Tx.value }],
  }));

  const img2Style = useAnimatedStyle(() => ({
    opacity: img2Opacity.value,
    transform: [{ translateX: img2Tx.value }],
  }));

  const img3Style = useAnimatedStyle(() => ({
    opacity: img3Opacity.value,
    transform: [{ translateY: img3Ty.value }],
  }));

  const img4Style = useAnimatedStyle(() => ({
    opacity: img4Opacity.value,
    transform: [{ translateY: img4Ty.value }],
  }));

  return (
    <View style={styles.container}>
      <Spacer height={verticalScale(50)} />
      <View style={styles.pairStage}>
        <Animated.Image
          source={IMAGES.story1}
          style={[styles.pairImage, { width: W1, height: H1 }, img1Style]}
          resizeMode="cover"
        />
        <Animated.Image
          source={IMAGES.story2}
          style={[styles.pairImage, { width: W2, height: H2 }, img2Style]}
          resizeMode="cover"
        />
      </View>
      <Spacer height={verticalScale(8)} />
      <Animated.Image
        source={IMAGES.story3}
        style={[{ width: W3, height: H3 }, img3Style]}
        resizeMode="cover"
      />
      <Spacer height={verticalScale(8)} />
      <Animated.Image
        source={IMAGES.story4}
        style={[{ width: W4, height: H4 }, img4Style]}
        resizeMode="cover"
      />
    </View>
  );
};

export default Storyboard;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    width: '100%',
  },
  pairStage: {
    width: WPAIR,
    height: H1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pairImage: {
    position: 'absolute',
    borderRadius: horizontalScale(8),
  },
});
