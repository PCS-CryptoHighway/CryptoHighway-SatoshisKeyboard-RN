import React from 'react';
import { View, Image } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { styles } from '../styles';
import { IMAGES } from '../../../constants/images';

interface Props {
  selectedImage: any | null; // Can be uri or local require
  onDropOnAnvil: () => void;
  isProcessing: boolean;
}

const AnvilMechanic: React.FC<Props> = ({
  selectedImage,
  onDropOnAnvil,
  isProcessing,
}) => {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const isDragging = useSharedValue(false);
  const anvilScale = useSharedValue(1);

  // Gesture definition Reanimated v4 style
  const pan = Gesture.Pan()
    .enabled(!isProcessing && !!selectedImage)
    .onStart(() => {
      isDragging.value = true;
    })
    .onUpdate(event => {
      translateX.value = event.translationX;
      translateY.value = event.translationY;

      // If dragged downwards towards the anvil
      if (event.translationY > 60) {
        anvilScale.value = withSpring(1.1);
      } else {
        anvilScale.value = withSpring(1);
      }
    })
    .onEnd(event => {
      isDragging.value = false;
      anvilScale.value = withSpring(1);

      // Hit test: dropped vertically downwards
      if (
        event.translationY > 80 ||
        (Math.abs(event.translationX) < 100 && event.translationY > 50)
      ) {
        runOnJS(onDropOnAnvil)();
      }

      translateX.value = withSpring(0);
      translateY.value = withSpring(0);
    });

  const animatedItemStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { scale: isDragging.value ? 1.2 : 1 },
      ],
      zIndex: isDragging.value ? 100 : 1,
      opacity: isProcessing ? 0.5 : 1,
    };
  });

  const animatedAnvilStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: anvilScale.value }],
    };
  });

  const imageSource =
    typeof selectedImage === 'string' ? { uri: selectedImage } : selectedImage;

  return (
    <View style={styles.anvilArea}>
      <Animated.View style={[animatedAnvilStyle]}>
        <Image
          source={IMAGES.equipment}
          style={[styles.anvilImage, isProcessing && styles.anvilActive]}
          resizeMode="contain"
        />
      </Animated.View>

      {selectedImage && (
        <GestureDetector gesture={pan}>
          <Animated.View style={[styles.dragItem, animatedItemStyle]}>
            <Image
              source={imageSource}
              style={styles.dragItemImage}
              resizeMode="contain"
            />
          </Animated.View>
        </GestureDetector>
      )}
    </View>
  );
};

export default AnvilMechanic;
