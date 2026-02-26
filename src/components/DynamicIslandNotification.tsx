import React, { useEffect } from 'react';
import { Text, StyleSheet, Pressable, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNotificationStore } from '../store/notificationStore';
import { horizontalScale, verticalScale } from '../utils/metrics';

const SPRING_CONFIG = {
  damping: 15,
  stiffness: 120,
  mass: 1,
};

const COLLAPSED_WIDTH = horizontalScale(120);
const COLLAPSED_HEIGHT = verticalScale(35);

const EXPANDED_WIDTH = horizontalScale(340);
const EXPANDED_HEIGHT = verticalScale(80);

const ANIMATION_OFFSET = verticalScale(20);
const MAX_BORDER_RADIUS = verticalScale(20);

const DynamicIslandNotification = () => {
  const insets = useSafeAreaInsets();
  const { isVisible, data, hideNotification } = useNotificationStore();

  const progress = useSharedValue(0);

  useEffect(() => {
    if (isVisible) {
      progress.value = withSpring(1, SPRING_CONFIG);
    } else {
      progress.value = withSpring(0, SPRING_CONFIG);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isVisible]);

  const animatedStyle = useAnimatedStyle(() => {
    const topOffset = Platform.OS === 'ios' ? insets.top : insets.top + 10;
    const startTop = topOffset - ANIMATION_OFFSET;

    const translateY = interpolate(
      progress.value,
      [0, 1],
      [startTop, topOffset],
      Extrapolation.CLAMP,
    );

    const width = interpolate(
      progress.value,
      [0, 1],
      [COLLAPSED_WIDTH, EXPANDED_WIDTH],
      Extrapolation.CLAMP,
    );

    const height = interpolate(
      progress.value,
      [0, 1],
      [COLLAPSED_HEIGHT, EXPANDED_HEIGHT],
      Extrapolation.CLAMP,
    );

    const borderRadius = interpolate(
      progress.value,
      [0, 1],
      [COLLAPSED_HEIGHT / 2, MAX_BORDER_RADIUS],
    );

    return {
      transform: [{ translateY }],
      width,
      height,
      borderRadius,
    };
  });

  const contentOpacityStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      progress.value,
      [0.5, 1],
      [0, 1],
      Extrapolation.CLAMP,
    );
    return { opacity };
  });

  if (!data && !isVisible) return null;

  const handlePress = () => {
    if (data?.onPress) {
      data.onPress();
    }
    hideNotification();
  };

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <Pressable style={styles.pressableArea} onPress={handlePress}>
        <Animated.View style={[styles.textContainer, contentOpacityStyle]}>
          <Text style={styles.title} numberOfLines={1}>
            {data?.title}
          </Text>
          {data?.body && (
            <Text style={styles.body} numberOfLines={2}>
              {data?.body}
            </Text>
          )}
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    alignSelf: 'center',
    backgroundColor: 'black',
    zIndex: 9999,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
    overflow: 'hidden',
  },
  pressableArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(15),
    paddingVertical: verticalScale(10),
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
    marginLeft: horizontalScale(10),
  },
  title: {
    color: 'white',
    fontSize: verticalScale(14),
    fontFamily: 'Inter-SemiBold',
  },
  body: {
    color: '#cccccc',
    fontSize: verticalScale(12),
    marginTop: verticalScale(2),
    fontFamily: 'Inter-Regular',
  },
});

export default DynamicIslandNotification;
